import { describe, expect, it } from "vitest";
import { hero } from "../combat/testkit";
import { Game } from "../core/game";
import { Rng } from "../core/rng";
import { registerJournal } from "../events/journal";
import type { AreaEvents, Step } from "../events/script";
import { C } from "../gfx/palette";
import type { Character } from "../rules/character";
import { coins, purseOf } from "../rules/money";
import { Area, type AreaData, E } from "../world/area";
import { type AreaSettings, AreaBuilder } from "../world/builder";
import { STONE } from "../world/walls";
import { AfterCombat } from "./afterCombat";
import { CombatScreen } from "./combat";
import { Explore } from "./explore";
import { Picker } from "./picker";
import { TextScreen } from "./textScreen";
import { TitleState } from "./title";
import { TreasureScreen } from "./treasure";

const SETTINGS: AreaSettings = {
  wallSet: "test",
  sky: C.Cyan,
  ground: C.Green,
  ceiling: C.Black,
  floor: C.DarkGrey,
  areaMapAllowed: true,
  start: { x: 0, y: 1, facing: E },
};

/** A walled lane of eight squares running east, with events on it. */
function lane(events: AreaEvents): AreaData {
  const b = new AreaBuilder("lane", "LANE", 8, 3).box(0, 0, 7, 2, STONE);
  return b.build({ ...SETTINGS, events });
}

interface Walk {
  game: Game;
  explore: Explore;
  party: Character[];
}

function walk(scripts: Record<string, Step[]>, squares: AreaEvents["squares"], more: Partial<AreaEvents> = {}, seed = 4): Walk {
  const game = new Game();
  game.push(new TitleState(game));
  const party = [hero("ANNA", ["fighter"], { gear: { weapon: "long-sword" } }), hero("BRON", ["fighter"], { gear: { weapon: "long-sword" } })];
  const explore = new Explore(game, { area: lane({ scripts, squares, ...more }), party, rng: new Rng(seed) });
  game.push(explore);
  for (let i = 0; i < 10; i++) game.key("space");
  game.key("M");
  return { game, explore, party };
}

function keys(game: Game, ...list: string[]): void {
  for (const key of list) game.key(key);
}

/** Win the fight on screen by hand: the monsters are struck down and the round played out. */
function winFight(game: Game): void {
  const screen = game.top as CombatScreen;
  expect(screen).toBeInstanceOf(CombatScreen);
  for (const c of screen.combat.combatants) {
    if (c.home === "monsters") {
      c.state = "dead";
      c.hp = -10;
    }
  }
  for (let i = 0; i < 400 && game.top === screen; i++) {
    if (screen.waitingFor === "show") game.update(60_000);
    else if (screen.waitingFor === "ask") game.key("N");
    else keys(game, "D", "G");
  }
}

describe("events on the map", () => {
  it("runs a square's event when the party steps onto it", () => {
    const { game, explore } = walk(
      { hello: [{ do: "picture", picture: "notice" }, { do: "text", text: "A SIGN POINTS EAST.", clear: true }, { do: "set", flag: "read", to: 1 }] },
      [{ x: 1, y: 1, on: "enter", event: "hello" }],
    );
    game.key("up");
    expect(explore.message).toEqual(["A SIGN POINTS EAST."]);
    expect(explore.flags.read).toBe(1);
    game.draw();
    // The event is over: the picture has gone and the next step clears the text.
    expect(explore.showing).toBeNull();
    game.key("up");
    expect(explore.message).toEqual([""]);
    expect(explore.position.x).toBe(2);
  });

  it("waits for Return at a pause and offers choices on the command line", () => {
    const { game, explore } = walk(
      {
        door: [
          { do: "text", text: "A DOOR OF BLACK IRON.", clear: true },
          { do: "pause" },
          {
            do: "menu",
            prompt: "WHAT NOW:",
            options: [
              { label: "KNOCK", then: [{ do: "text", text: "NOBODY ANSWERS.", clear: true }] },
              { label: "LEAVE", then: [{ do: "back" }] },
            ],
          },
        ],
      },
      [{ x: 1, y: 1, on: "enter", event: "door" }],
    );
    game.key("up");
    expect(explore.commandLine).toBe("PRESS <RETURN> OR BUTTON TO CONTINUE");
    // Walking is held up while the event waits.
    game.key("up");
    expect(explore.position.x).toBe(1);
    game.key("enter");
    expect(explore.commandLine).toBe("WHAT NOW: KNOCK LEAVE");
    game.draw();
    game.key("L");
    expect(explore.position.x).toBe(0);
    expect(explore.inEvent).toBe(false);
    game.key("up");
    keys(game, "enter", "K");
    expect(explore.message).toEqual(["NOBODY ANSWERS."]);
  });

  it("shows a list of choices in the text window", () => {
    const { game, explore } = walk(
      {
        clerk: [
          {
            do: "menu",
            vertical: true,
            prompt: "WHICH TASK?",
            options: [
              { label: "CLEAR THE LANE", then: [{ do: "set", flag: "task", to: 1 }] },
              { label: "GUARD THE GATE", then: [{ do: "set", flag: "task", to: 2 }] },
            ],
          },
        ],
      },
      [{ x: 1, y: 1, on: "enter", event: "clerk" }],
    );
    game.key("up");
    expect(explore.message).toEqual(["WHICH TASK?"]);
    expect(explore.listChoices).toEqual(["CLEAR THE LANE", "GUARD THE GATE"]);
    game.draw();
    keys(game, "down", "enter");
    expect(explore.flags.task).toBe(2);
  });

  it("runs a search event on LOOK, and on a step with SEARCH on", () => {
    const scripts = { loose: [{ do: "text", text: "A LOOSE STONE HIDES A KEY.", clear: true } as Step, { do: "add", flag: "found", by: 1 } as Step] };
    const { game, explore } = walk(scripts, [{ x: 1, y: 1, on: "search", event: "loose" }]);
    game.key("up");
    expect(explore.flags.found).toBeUndefined();
    keys(game, "enter", "L");
    expect(explore.message).toEqual(["A LOOSE STONE HIDES A KEY."]);
    expect(explore.flags.found).toBe(1);
    // Elsewhere there is nothing.
    keys(game, "M", "up", "enter", "L");
    expect(explore.message).toEqual(["YOU LOOK AROUND AND FIND NOTHING."]);
    keys(game, "S", "M", "down", "up");
    expect(explore.position.x).toBe(1);
    expect(explore.flags.found).toBe(2);
  });

  it("meets wandering monsters by the area's chance until its quota is met", () => {
    const scripts = { wander: [{ do: "add", flag: "met", by: 1 } as Step, { do: "add", flag: "beaten", by: 1 } as Step] };
    const { game, explore } = walk(scripts, [], { random: { chance: 14, outOf: 14, event: "wander", counter: "beaten", quota: 2 } });
    keys(game, "up", "up", "up", "up");
    expect(explore.flags.met).toBe(2);
  });

  it("refers to the journal, shows the entry and keeps it for later", () => {
    registerJournal({ 77: "A LETTER IN A HASTY HAND." });
    const { game, explore } = walk({ note: [{ do: "journal", entry: 77 }] }, [{ x: 1, y: 1, on: "enter", event: "note" }]);
    game.key("up");
    expect(explore.message).toEqual(["READ JOURNAL ENTRY 77"]);
    game.key("enter");
    const page = game.top as TextScreen;
    expect(page.lines).toEqual(["JOURNAL ENTRY 77", "", "A LETTER IN A HASTY HAND."]);
    game.draw();
    game.key("space");
    expect(game.top).toBe(explore);
    keys(game, "enter", "J");
    const journal = game.top as Picker;
    expect(journal.items.map((i) => i.label)).toEqual(["JOURNAL ENTRY 77"]);
    game.key("R");
    expect((game.top as TextScreen).lines[0]).toBe("JOURNAL ENTRY 77");
  });
});

describe("encounters on the map", () => {
  const goblins: Step[] = [
    {
      do: "encounter",
      name: "GOBLINS",
      monsters: [{ monster: "goblin", count: 2 }],
      distance: 1,
      surprise: false,
      text: ["GOBLINS BLOCK THE LANE.", "GOBLINS COME UP THE LANE."],
      parlay: { nice: [{ do: "text", text: "THEY LET YOU BY.", clear: true }, { do: "leave" }] },
      treasure: { coins: { gold: 6 } },
      won: [{ do: "set", flag: "beaten", to: 1 }],
      left: [{ do: "set", flag: "spared", to: 1 }],
    },
  ];
  const squares: AreaEvents["squares"] = [{ x: 1, y: 1, on: "enter", event: "goblins" }];

  it("shows the monsters with the encounter menu and lets the party talk its way past", () => {
    const { game, explore } = walk({ goblins }, squares);
    game.key("up");
    expect(explore.showing).toBe("monster:goblin");
    expect(explore.message).toEqual(["GOBLINS COME UP THE LANE."]);
    expect(explore.commandLine).toBe("COMBAT WAIT FLEE ADVANCE");
    game.draw();
    game.key("A");
    expect(explore.message).toEqual(["GOBLINS BLOCK THE LANE."]);
    expect(explore.commandLine).toBe("COMBAT WAIT FLEE PARLAY");
    game.key("P");
    expect(explore.commandLine).toBe("HAUGHTY SLY NICE MEEK ABUSIVE");
    game.key("N");
    expect(explore.message).toEqual(["THEY LET YOU BY."]);
    expect(explore.flags.spared).toBe(1);
    expect(explore.inEvent).toBe(false);
    expect(explore.showing).toBeNull();
  });

  it("announces the battle, fights it, shares the experience and opens the treasure", () => {
    const { game, explore, party } = walk({ goblins }, squares);
    keys(game, "up", "C");
    expect(explore.message).toEqual(["A BATTLE BEGINS"]);
    expect(game.top).toBe(explore);
    game.update(1000);
    const fight = game.top as CombatScreen;
    expect(fight.combat.side("monsters")).toHaveLength(2);
    winFight(game);
    const after = game.top as AfterCombat;
    // Two goblin guards at 14, their 36 silver and the 6 gold of the encounter: 28 + 1.8 + 6, by two.
    expect(after.lines).toEqual(["THE PARTY HAS WON !", "", "EACH SHARE IS 17", "EXPERIENCE POINTS"]);
    game.key("enter");
    const treasure = game.top as TreasureScreen;
    expect(treasure).toBeInstanceOf(TreasureScreen);
    expect(treasure.coins).toMatchObject({ silver: 36, gold: 6 });
    expect(treasure.items).toEqual(["short-sword", "shield", "studded-leather", "short-sword", "shield", "studded-leather"]);
    expect(explore.flags.beaten).toBeUndefined();
    keys(game, "S", "E", "L");
    expect(game.top).toBe(explore);
    expect(explore.flags.beaten).toBe(1);
    expect(party.map((ch) => purseOf(ch).silver)).toEqual([18, 18]);
    expect(explore.clock.minutes).toBeGreaterThan(1);
  });

  it("ends the game when the party is destroyed", () => {
    const { game, explore, party } = walk({ goblins }, squares);
    keys(game, "up", "C");
    game.update(1000);
    const fight = game.top as CombatScreen;
    for (const c of fight.combat.combatants) {
      if (c.home === "party") {
        c.state = "dead";
        c.hp = -10;
      }
    }
    for (let i = 0; i < 50 && game.top === fight; i++) {
      if (fight.waitingFor === "show") game.update(60_000);
      else keys(game, "D", "G");
    }
    expect((game.top as AfterCombat).result).toBe("lost");
    game.key("enter");
    expect(game.top?.name).toBe("title");
    expect(party.every((ch) => ch.status === "dead")).toBe(true);
    expect(explore.flags.beaten).toBeUndefined();
  });
});

describe("the treasure screen", () => {
  function open(): { game: Game; screen: TreasureScreen; party: Character[]; closed: () => boolean } {
    const game = new Game();
    game.push(new TitleState(game));
    const party = [hero("ANNA", ["fighter"], { gold: 10 }), hero("BRON", ["fighter"], { gold: 0 }), hero("CYD", ["thief"], { gold: 5 })];
    let closed = false;
    const screen = new TreasureScreen(game, party, coins({ silver: 84, gold: 7 }), ["short-sword", "shield", "studded-leather"], () => (closed = true));
    game.push(screen);
    return { game, screen, party, closed: () => closed };
  }

  it("offers VIEW TAKE POOL SHARE EXIT, and TAKE asks for money or items", () => {
    const { game, screen } = open();
    expect(screen.commandLine).toBe("VIEW TAKE POOL SHARE EXIT");
    game.draw();
    game.key("T");
    expect(screen.commandLine).toBe("TAKE: MONEY ITEMS EXIT");
    game.key("V");
    expect(screen.commandLine).toBe("TAKE: MONEY ITEMS EXIT");
  });

  it("takes money by kind and amount for the chosen character", () => {
    const { game, screen, party } = open();
    keys(game, "down", "T", "M");
    expect(screen.showing).toBe("money");
    expect(screen.highlighted).toBe("SILVER");
    game.draw();
    game.key("enter");
    expect(screen.commandLine).toBe("TAKE HOW MUCH SILVER 0");
    keys(game, "4", "0");
    expect(screen.commandLine).toBe("TAKE HOW MUCH SILVER 40");
    game.key("enter");
    expect(screen.coins.silver).toBe(44);
    expect(purseOf(party[1]!).silver).toBe(40);
    // Asking for more than is there takes what is there.
    keys(game, "enter", "9", "9", "9", "enter");
    expect(screen.coins.silver).toBe(0);
    expect(screen.highlighted).toBe("GOLD");
    // EXIT goes back to the first menu. [C64]
    keys(game, "down", "enter");
    expect(screen.showing).toBe("top");
  });

  it("takes items one at a time from the list", () => {
    const { game, screen, party } = open();
    keys(game, "T", "I");
    expect(screen.commandLine).toBe("ITEMS: TAKE EXIT");
    game.draw();
    game.key("T");
    expect(screen.commandLine).toBe("TAKE WHICH ITEM");
    expect(screen.highlighted).toBe("SHORT SWORD");
    keys(game, "down", "enter");
    expect(party[0]!.items).toEqual([{ id: "shield" }]);
    expect(screen.items).toEqual(["short-sword", "studded-leather"]);
    // The EXIT row gives the command line back.
    keys(game, "down", "enter");
    expect(screen.showing).toBe("items");
  });

  it("pools the party's own money and shares the heap out, odd coins to the first in line", () => {
    const { game, screen, party } = open();
    game.key("P");
    expect(screen.commandLine).toBe("POOL MONEY : YES NO");
    game.key("Y");
    expect(screen.coins).toMatchObject({ silver: 84, gold: 22 });
    expect(party.map((ch) => ch.gold)).toEqual([0, 0, 0]);
    game.key("S");
    expect(party.map((ch) => ch.gold)).toEqual([8, 7, 7]);
    expect(party.map((ch) => purseOf(ch).silver)).toEqual([28, 28, 28]);
    // With the money gone SHARE is gone too. [C64]
    expect(screen.commandLine).toBe("VIEW TAKE POOL EXIT");
  });

  it("asks before leaving treasure behind", () => {
    const { game, screen, closed } = open();
    game.key("E");
    expect(screen.commandLine).toBe("GO BACK LEAVE TREASURE");
    game.draw();
    game.key("G");
    expect(screen.showing).toBe("top");
    keys(game, "E", "L");
    expect(closed()).toBe(true);
    expect(game.top?.name).toBe("title");
  });
});

describe("the test grounds", () => {
  it("has a notice with a journal entry east of the start", () => {
    const game = new Game();
    const explore = new Explore(game, { rng: new Rng(11) });
    game.push(explore);
    for (let i = 0; i < 10; i++) game.key("space");
    // The start faces south; turn east and walk two squares, past whatever wanders by.
    keys(game, "M", "left", "up");
    for (let i = 0; i < 40 && explore.position.x < 10; i++) {
      if (explore.inEvent) {
        game.update(1000);
        if (game.top instanceof CombatScreen) winFight(game);
        else if (game.top instanceof AfterCombat) game.key("enter");
        else if (game.top instanceof TreasureScreen) keys(game, "E", "L");
        else keys(game, "F", "C", "enter");
      } else game.key("up");
    }
    expect(explore.position).toMatchObject({ x: 10, y: 1 });
    expect(explore.flags.notice).toBe(1);
    expect(explore.message.join(" ")).toContain("READ JOURNAL ENTRY 1");
    expect(new Area(explore.area.data).data.events?.squares).toHaveLength(13);
  });
});
