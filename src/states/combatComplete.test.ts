import { describe, expect, it } from "vitest";
import { fieldFromText } from "../combat/battlefield";
import { isHelpless } from "../combat/combatant";
import { Game } from "../core/game";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import { type TestFightOptions, startTestFight } from "../demo/testFight";
import type { Character } from "../rules/character";
import { MONSTERS, type MonsterDef } from "../rules/monsters";
import { E } from "../world/area";
import { CombatScreen } from "./combat";
import { Picker } from "./picker";
import { TitleState } from "./title";

interface Running {
  game: Game;
  screen: CombatScreen;
  party: Character[];
}

function practice(monsters: MonsterDef[], seed = 5, options: TestFightOptions = {}, pick?: (p: Character[]) => Character[]): Running {
  const game = new Game();
  game.push(new TitleState(game));
  const party = pick ? pick(demoParty()) : demoParty();
  startTestFight(game, party, new Rng(seed), { monsters, ...options });
  return { game, screen: game.top as CombatScreen, party };
}

/** Let the messages and the computer's moves run until the player is asked for something. */
function settle(game: Game): void {
  for (let i = 0; i < 4000; i++) {
    const top = game.top;
    if (!(top instanceof CombatScreen) || top.waitingFor !== "show") return;
    game.update(60_000);
  }
  throw new Error("the fight did not come back to the player");
}

/** Guard with everyone until it is the named character's turn. */
function waitFor(game: Game, screen: CombatScreen, name: string): void {
  for (let i = 0; i < 60; i++) {
    settle(game);
    if (game.top !== screen) throw new Error("the fight ended first");
    if (screen.waitingFor === "menu" && screen.actor?.name === name) return;
    if (screen.waitingFor === "ask") game.key("Y");
    else {
      game.key("D");
      game.key("G");
    }
  }
  throw new Error(`${name} never got a turn`);
}

const FAR = { fight: { distance: 2 } };

describe("casting on the combat screen", () => {
  it("offers CAST to a character with spells in memory and TURN to a cleric", () => {
    const { game, screen } = practice([MONSTERS.kobold], 5, FAR);
    waitFor(game, screen, "EMRYS");
    expect(screen.commandLine).toBe("MOVE VIEW AIM CAST QUICK DONE");
    waitFor(game, screen, "BRENNA");
    expect(screen.commandLine).toBe("MOVE VIEW AIM CAST TURN QUICK DONE");
    waitFor(game, screen, "ALDRIC");
    expect(screen.commandLine).toBe("MOVE VIEW AIM QUICK DONE");
  });

  it("picks a spell from the list, aims it and casts it", () => {
    const kobolds = Array.from({ length: 3 }, () => MONSTERS.kobold);
    const { game, screen } = practice(kobolds, 5, FAR);
    waitFor(game, screen, "EMRYS");
    const mage = screen.actor!;
    expect(mage.spells).toEqual(["m-sleep"]);
    game.key("C");
    const list = game.top as Picker;
    expect(list).toBeInstanceOf(Picker);
    expect(list.items.map((i) => i.label)).toEqual(["SLEEP"]);
    expect(list.commandLine).toBe("CAST EXIT");
    game.draw();
    game.key("C");
    expect(game.top).toBe(screen);
    expect(screen.waitingFor).toBe("aim");
    // Go round to a kobold; the distance is shown while a spell is aimed.
    for (let i = 0; i < 12 && screen.shown?.side !== "monsters"; i++) game.key("N");
    expect(screen.shown?.name).toBe("KOBOLD");
    expect(screen.message[0]).toMatch(/^RANGE = \d+$/);
    expect(screen.commandLine).toBe("NEXT PREV MANUAL TARGET EXIT");
    game.draw();
    game.key("T");
    expect(screen.message).toEqual(["EMRYS", "CASTS A SPELL", "SPELL:", "SLEEP"]);
    settle(game);
    expect(mage.spells).toEqual([]);
    expect(screen.combat.side("monsters").some(isHelpless)).toBe(true);
  });

  it("leaves the spell in memory when aiming is given up", () => {
    const { game, screen } = practice([MONSTERS.kobold], 5, FAR);
    waitFor(game, screen, "EMRYS");
    game.key("C");
    game.key("C");
    game.key("E");
    expect(screen.waitingFor).toBe("menu");
    expect(screen.actor!.spells).toEqual(["m-sleep"]);
  });

  it("shoots at what is aimed at from a distance", () => {
    // DESSA the fighter/thief is lent a short bow.
    const { game, screen } = practice([MONSTERS.ogre], 5, FAR);
    waitFor(game, screen, "DESSA");
    const archer = screen.actor!;
    expect(archer.ammo).toBe(20);
    game.key("A");
    for (let i = 0; i < 12 && screen.shown?.side !== "monsters"; i++) game.key("N");
    expect(screen.commandLine).toContain("TARGET");
    game.key("T");
    expect(screen.message.slice(0, 3)).toEqual(["DESSA", "ATTACKS", "OGRE"]);
    settle(game);
    expect(archer.ammo).toBe(18);
  });
});

describe("the computer playing for the party", () => {
  it("plays the turn of a character put on QUICK, until Space takes it back", () => {
    const { game, screen } = practice([MONSTERS.ogre, MONSTERS.ogre], 5, FAR);
    settle(game);
    const first = screen.actor!;
    game.key("Q");
    expect(first.control).toBe("computer");
    expect(screen.waitingFor).toBe("show");
    // Space while the computer plays gives every character back.
    game.key("space");
    expect(first.control).toBe("player");
  });

  it("plays the whole fight with Alt-Q", () => {
    const { game, screen } = practice(Array.from({ length: 4 }, () => MONSTERS.kobold), 7);
    settle(game);
    game.key("ALT+Q");
    settle(game);
    // Nobody was asked for a command until the fight was decided.
    const top = game.top;
    const decided = top !== screen || screen.waitingFor === "ask";
    expect(decided).toBe(true);
    expect(screen.combat.cleared || screen.combat.result !== undefined).toBe(true);
  });

  it("switches the party's magic on and off with Alt-M", () => {
    const { game, screen } = practice([MONSTERS.kobold], 5, FAR);
    settle(game);
    expect(screen.quickMagic).toBe(false);
    game.key("ALT+M");
    expect(screen.quickMagic).toBe(true);
    expect(screen.message).toEqual(["MAGIC ON"]);
  });
});

describe("leaving a fight", () => {
  it("asks before fleeing over the edge, and a party that got away is back where it was", () => {
    const plan = { field: fieldFromText(["........", "........", "........", "........", "........"]), home: { x: 1, y: 2 }, facing: E };
    let result: string | undefined = "none";
    const { game, screen, party } = practice(
      [MONSTERS.kobold],
      5,
      { plan, fight: { surprised: "monsters" }, onDone: (r) => (result = r) },
      (p) => p.slice(0, 1),
    );
    settle(game);
    game.key("M");
    game.key("left");
    settle(game);
    game.key("left");
    expect(screen.commandLine).toBe("FLEE: YES NO");
    game.key("N");
    expect(screen.waitingFor).toBe("move");
    game.key("left");
    game.key("Y");
    expect(screen.message).toEqual(["ALDRIC", "GOT AWAY"]);
    settle(game);
    expect(game.top?.name).toBe("title");
    expect(result).toBe("fled");
    expect(party[0]!.status).toBe("okay");
  });
});
