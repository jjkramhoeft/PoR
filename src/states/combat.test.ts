import { describe, expect, it } from "vitest";
import { fieldToText } from "../combat/battlefield";
import { SQUARE, fieldFromArea, openField, setUpFight } from "../combat/setup";
import { Game } from "../core/game";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import { type TestFightOptions, startTestFight } from "../demo/testFight";
import { C } from "../gfx/palette";
import type { Character } from "../rules/character";
import { MONSTERS, type MonsterDef } from "../rules/monsters";
import { Area, E, N, S, W } from "../world/area";
import { AreaBuilder } from "../world/builder";
import { STONE } from "../world/walls";
import { AfterCombat } from "./afterCombat";
import { CombatScreen } from "./combat";
import { Explore } from "./explore";
import { TitleState } from "./title";

const SETTINGS = { wallSet: "test", sky: C.Cyan, ground: C.Green, ceiling: C.Black, floor: C.DarkGrey, areaMapAllowed: true };

/** A walled yard of 6 by 4 squares with a wall and a door across the middle. */
function yard(): Area {
  const b = new AreaBuilder("yard", "YARD", 6, 4);
  b.box(0, 0, 5, 3, STONE);
  b.vwall(3, 0, 3, STONE);
  b.door(3, 1, W);
  return new Area(b.build({ ...SETTINGS, start: { x: 1, y: 1, facing: E } }));
}

describe("laying out a fight", () => {
  it("turns the map's walls into lines of wall tiles around the party's square", () => {
    const plan = fieldFromArea(yard(), { x: 1, y: 1, facing: E });
    const rows = fieldToText(plan.field);
    // The party's square is the fifth across and third down; its middle is open floor.
    expect(plan.home).toEqual({ x: 4 * SQUARE + 2, y: 2 * SQUARE + 2 });
    expect(rows[plan.home.y]![plan.home.x]).toBe(".");
    // The yard's north wall is one square up: a full line of wall tiles.
    expect(rows[SQUARE]!.slice(3 * SQUARE, 9 * SQUARE)).toBe("#".repeat(6 * SQUARE));
    // Open ground between squares of the yard has no wall line.
    expect(rows[2 * SQUARE]!.slice(3 * SQUARE + 1, 4 * SQUARE)).toBe("....");
    // Everything off the map is solid.
    expect(rows[0]).toBe("#".repeat(50));
    expect(rows[12]!.slice(0, 3 * SQUARE)).toBe("#".repeat(3 * SQUARE));
  });

  it("leaves a gap two tiles wide where a wall has a door", () => {
    const plan = fieldFromArea(yard(), { x: 1, y: 1, facing: E });
    const x = 6 * SQUARE; // the line between map columns 2 and 3
    const column = (y0: number) => [0, 1, 2, 3, 4].map((i) => fieldToText(plan.field)[y0 + i]![x]).join("");
    expect(column(1 * SQUARE)).toBe("#####"); // map row 0: plain wall
    expect(column(2 * SQUARE)).toBe("##..#"); // map row 1: the door
  });

  it("stands the party in ranks of three behind its front line, facing the monsters", () => {
    const party = demoParty();
    const monsters: MonsterDef[] = Array.from({ length: 5 }, () => MONSTERS.goblin);
    const fight = setUpFight(openField(E), party, monsters, new Rng(3));
    const heroes = fight.side("party");
    const foes = fight.side("monsters");
    expect(heroes).toHaveLength(6);
    expect(foes).toHaveLength(5);
    const home = openField(E).home;
    // Facing east: the first three stand in a column on the home tile's line, the rest one tile west.
    expect(heroes.slice(0, 3).map((c) => c.x)).toEqual([home.x, home.x, home.x]);
    expect(heroes.slice(3).map((c) => c.x)).toEqual([home.x - 1, home.x - 1, home.x - 1]);
    expect(heroes.every((c) => c.facing === 2)).toBe(true);
    // The monsters start two tiles in front and look back at the party.
    expect(foes.every((c) => c.x === home.x + 2 && c.facing === 6)).toBe(true);
    const tiles = new Set(fight.combatants.map((c) => `${c.x},${c.y}`));
    expect(tiles.size).toBe(11);
  });

  it("leaves out monsters that have no room and characters who are not OK", () => {
    // One square shut in by walls: the party's own square.
    const b = new AreaBuilder("cell", "CELL", 3, 3);
    b.box(0, 0, 2, 2, STONE).room(1, 1, 1, 1, STONE);
    const area = new Area(b.build({ ...SETTINGS, start: { x: 1, y: 1, facing: N } }));
    const party = demoParty();
    party[5]!.status = "dead";
    const monsters: MonsterDef[] = Array.from({ length: 30 }, () => MONSTERS.kobold);
    const fight = setUpFight(fieldFromArea(area, { x: 1, y: 1, facing: S }), party, monsters, new Rng(3));
    expect(fight.side("party")).toHaveLength(5);
    // Monsters only stand in front of the party, and the cell has one row of four tiles there.
    expect(fight.side("monsters")).toHaveLength(4);
    for (const c of fight.combatants) expect(fight.field.isWall(c.x, c.y)).toBe(false);
  });
});

interface Running {
  game: Game;
  screen: CombatScreen;
  party: Character[];
}

/** A practice fight on an open field, on top of the title screen. */
function practice(monsters: MonsterDef[], seed = 5, options: TestFightOptions = {}, size = 6): Running {
  const game = new Game();
  game.push(new TitleState(game));
  const party = demoParty().slice(0, size);
  startTestFight(game, party, new Rng(seed), { monsters, ...options });
  return { game, screen: game.top as CombatScreen, party };
}

/** Let the messages and the monsters' moves run until the player is asked for something. */
function settle(game: Game): void {
  for (let i = 0; i < 2000; i++) {
    const top = game.top;
    if (!(top instanceof CombatScreen) || top.waitingFor !== "show") return;
    game.update(60_000);
  }
  throw new Error("the fight did not come back to the player");
}

/** Play the party by hand until the fight is over: attack whoever is in reach, otherwise guard. */
function fightOn(game: Game): void {
  for (let turns = 0; turns < 400; turns++) {
    settle(game);
    const screen = game.top;
    if (!(screen instanceof CombatScreen)) return;
    if (screen.waitingFor === "ask") {
      game.key("N"); // CONTINUE BATTLE : NO
      continue;
    }
    // Look through the aim list for someone in reach of a blow.
    game.key("A");
    for (let i = 0; i < 12 && !screen.commandLine.includes("TARGET"); i++) game.key("N");
    if (screen.commandLine.includes("TARGET")) game.key("T");
    else {
      game.key("E");
      game.key("D");
      game.key("G");
    }
  }
  throw new Error("the fight did not end");
}

describe("the combat screen", () => {
  it("gives a party member the combat menu on its turn", () => {
    const { game, screen } = practice([MONSTERS.kobold]);
    settle(game);
    expect(screen.waitingFor).toBe("menu");
    expect(screen.actor?.side).toBe("party");
    expect(screen.commandLine).toBe("MOVE VIEW AIM QUICK DONE");
    game.draw();
  });

  it("counts the movement down on the command line while moving", () => {
    // One character, and a kobold a square off that is surprised and cannot act yet.
    const { game, screen } = practice([MONSTERS.kobold], 5, { fight: { surprised: "monsters", distance: 1 } }, 1);
    settle(game);
    const actor = screen.actor!;
    const before = { x: actor.x, y: actor.y, left: actor.movement };
    game.key("M");
    expect(screen.commandLine).toBe(`MOVE/ATTACK, MOVE LEFT = ${before.left}`);
    game.key("left");
    settle(game);
    expect([actor.x, actor.y]).toEqual([before.x - 1, before.y]);
    expect(screen.commandLine).toBe(`MOVE/ATTACK, MOVE LEFT = ${before.left - 1}`);
    // A diagonal step costs one and a half; the line drops the half.
    game.key("7");
    settle(game);
    expect([actor.x, actor.y]).toEqual([before.x - 2, before.y - 1]);
    expect(screen.commandLine).toBe(`MOVE/ATTACK, MOVE LEFT = ${before.left - 3}`);
    game.key("enter");
    expect(screen.waitingFor).toBe("menu");
    expect(screen.actor).toBe(actor);
  });

  it("opens the sheet from VIEW and comes back to the same turn", () => {
    const { game, screen } = practice([MONSTERS.kobold]);
    settle(game);
    const actor = screen.actor;
    game.key("V");
    expect(game.top?.name).toBe("sheet");
    game.draw();
    game.key("E");
    expect(game.top).toBe(screen);
    expect(screen.actor).toBe(actor);
    expect(screen.waitingFor).toBe("menu");
  });

  it("aims at the enemies in turn and offers TARGET only within reach", () => {
    const { game, screen } = practice([MONSTERS.kobold, MONSTERS.kobold]);
    settle(game);
    game.key("A");
    expect(screen.waitingFor).toBe("aim");
    const far = screen.commandLine === "NEXT PREV MANUAL EXIT";
    const near = screen.commandLine === "NEXT PREV MANUAL TARGET EXIT";
    expect(far || near).toBe(true);
    // NEXT goes round everyone else on the field, friends too, and ends on the aimer.
    const seen = new Set([screen.shown]);
    for (let i = 0; i < 7; i++) {
      game.key("N");
      game.draw();
      seen.add(screen.shown);
    }
    expect(seen.size).toBe(8);
    expect(screen.shown).toBe(screen.actor);
    game.key("M");
    expect(screen.commandLine).toBe("PRESS BUTTON TO TARGET");
    game.key("escape");
    game.key("E");
    expect(screen.waitingFor).toBe("menu");
  });

  it("shows the DONE menu, with BANDAGE only while someone is dying", () => {
    const { game, screen } = practice([MONSTERS.kobold]);
    settle(game);
    game.key("D");
    expect(screen.commandLine).toBe("GUARD DELAY QUIT SPEED EXIT");
    const victim = screen.combat.side("party").find((c) => c !== screen.actor)!;
    victim.hp = -3;
    victim.state = "dying";
    expect(screen.commandLine).toBe("GUARD DELAY QUIT BANDAGE SPEED EXIT");
    game.key("B");
    expect(victim).toMatchObject({ hp: 0, state: "unconscious" });
    // The bandager's turn is over, and nothing is said about it.
    expect(screen.message).toEqual([]);
  });

  it("changes the message speed from the DONE menu", () => {
    const { game, screen } = practice([MONSTERS.kobold]);
    settle(game);
    game.key("D");
    game.key("S");
    expect(screen.commandLine).toBe("GAMESPEED (2) : SLOWER FASTER EXIT");
    game.key("S");
    expect(screen.commandLine).toBe("GAMESPEED (3) : SLOWER FASTER EXIT");
    for (let i = 0; i < 12; i++) game.key("F");
    expect(screen.commandLine).toBe("GAMESPEED (0) : SLOWER FASTER EXIT");
    game.key("E");
    expect(screen.waitingFor).toBe("done");
  });

  it("tells a blow in the panel and hurries on at a key press", () => {
    const { game, screen } = practice(Array.from({ length: 4 }, () => MONSTERS.goblin));
    // Run until some blow is being told.
    for (let i = 0; i < 400 && !screen.message.includes("ATTACKS"); i++) {
      if (screen.waitingFor === "show") game.update(50);
      else if (screen.waitingFor === "ask") game.key("N");
      else {
        game.key("D");
        game.key("G");
      }
    }
    const [attacker, verb, defender, outcome] = screen.message;
    expect(verb).toBe("ATTACKS");
    expect(screen.combat.combatants.map((c) => c.name)).toEqual(expect.arrayContaining([attacker, defender]));
    expect(outcome === "AND MISSES..." || /^AND HITS FOR \d+$/.test(outcome!)).toBe(true);
    game.draw();
    game.key("space");
    game.update(1);
    expect(screen.message.slice(0, 4)).not.toEqual([attacker, verb, defender, outcome]);
  });

  it("ends a won fight with the experience screen and writes the result to the characters", () => {
    const { game, party } = practice([MONSTERS.kobold, MONSTERS.kobold, MONSTERS.kobold]);
    fightOn(game);
    const after = game.top as AfterCombat;
    expect(after.name).toBe("after-combat");
    expect(after.result).toBe("won");
    // Three kobolds at 8 each, shared six ways.
    expect(after.lines).toEqual(["THE PARTY HAS WON !", "", "EACH SHARE IS 4", "EXPERIENCE POINTS"]);
    game.draw();
    for (const ch of party.filter((c) => c.status === "okay")) expect(ch.exp).toBeGreaterThanOrEqual(4);
    // The lent gear has gone back.
    expect(party.every((ch) => ch.gear === undefined)).toBe(true);
    game.key("enter");
    expect(game.top?.name).toBe("title");
  });

  it("ends a lost fight with the party's destruction", () => {
    const horde = Array.from({ length: 40 }, () => MONSTERS.orc);
    const { game, party } = practice(horde, 11);
    fightOn(game);
    const after = game.top as AfterCombat;
    expect(after.result).toBe("lost");
    expect(after.lines.join(" ")).toBe("THE MONSTERS REJOICE FOR THE PARTY HAS BEEN DESTROYED");
    // A practice fight puts the party back on its feet.
    expect(party.every((ch) => ch.status === "okay" && ch.hp === ch.hpMax && ch.exp === 0)).toBe(true);
    game.key("enter");
    expect(game.top?.name).toBe("title");
  });

  it("starts a practice fight where the party stands in the test area, and counts its minutes", () => {
    const game = new Game();
    const explore = new Explore(game, { rng: new Rng(9) });
    game.push(explore);
    for (let i = 0; i < 10; i++) game.key("space");
    const before = explore.clock.toString();
    game.key("F");
    const screen = game.top as CombatScreen;
    expect(screen.name).toBe("combat");
    // The street of the test area is walled to the north: wall tiles are on the field.
    expect(fieldToText(screen.combat.field).some((row) => row.includes("#"))).toBe(true);
    fightOn(game);
    game.key("enter");
    expect(game.top).toBe(explore);
    expect(explore.clock.toString()).not.toBe(before);
  });
});
