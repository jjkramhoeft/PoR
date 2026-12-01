import { describe, expect, it } from "vitest";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import {
  attacksInRound,
  backstabMultiplier,
  experienceGain,
  hits,
  rollInitiative,
  rollSurprise,
  strikesRear,
} from "../rules/attack";
import { type Character, armourClass, armourClassRear, damageText, movement } from "../rules/character";
import type { ClassId } from "../rules/classes";
import type { Gear } from "../rules/items";
import { MONSTERS, type MonsterId } from "../rules/monsters";
import { adjacent, directionTo, distance, fieldFromText } from "./battlefield";
import { type CombatEvent, Combat, type CombatOptions } from "./combat";
import { type Combatant, fromCharacter, fromMonster } from "./combatant";
import { computerTurn as monsterTurn } from "./ai";

/** Dice that come up as told; once the script runs out they fall back to a seeded generator. */
class Scripted extends Rng {
  private queue: number[] = [];

  constructor(...rolls: number[]) {
    super(1);
    this.queue = rolls;
  }

  push(...rolls: number[]): void {
    this.queue.push(...rolls);
  }

  get left(): number {
    return this.queue.length;
  }

  override int(min: number, max: number): number {
    const next = this.queue.shift();
    if (next === undefined) return super.int(min, max);
    if (next < min || next > max) throw new Error(`scripted roll ${next} is outside ${min}-${max}`);
    return next;
  }
}

/** A level 1 character with average scores, so no bonus gets in the way unless asked for. */
function hero(name: string, classes: ClassId[] = ["fighter"], over: Partial<Character> = {}): Character {
  return {
    ...demoParty()[0]!,
    name,
    classes,
    levels: classes.map(() => 1),
    abilities: { str: 10, int: 10, wis: 10, dex: 10, con: 10, cha: 10 },
    strPercent: 0,
    hp: 10,
    hpMax: 10,
    exp: 0,
    status: "okay",
    gear: undefined,
    ...over,
  };
}

const OPEN = ["..........", "..........", "..........", "..........", ".........."];

interface Setup {
  fight: Combat;
  rng: Scripted;
  all: Combatant[];
}

type Entry = [who: Character | MonsterId, x: number, y: number];

/** A fight on a small field with everyone put where the test wants them. */
function fight(entries: Entry[], rolls: number[] = [], options: CombatOptions = {}, rows = OPEN): Setup {
  const rng = new Scripted(...rolls);
  const all = entries.map(([who, x, y], i) => {
    const c = typeof who === "string" ? fromMonster(i + 1, MONSTERS[who]) : fromCharacter(i + 1, who);
    c.x = x;
    c.y = y;
    return c;
  });
  return { fight: new Combat(fieldFromText(rows), all, rng, options), rng, all };
}

function attacks(events: CombatEvent[]): Extract<CombatEvent, { type: "attack" }>[] {
  return events.filter((e): e is Extract<CombatEvent, { type: "attack" }> => e.type === "attack");
}

describe("the dice of a fight", () => {
  it("hits when the roll reaches THAC0 minus armour class", () => {
    expect(hits(14, 20, 6)).toBe(true);
    expect(hits(13, 20, 6)).toBe(false);
  });

  it("always misses on 1 and always hits on 20", () => {
    expect(hits(1, 5, 10)).toBe(false);
    expect(hits(20, 30, 0)).toBe(true);
  });

  it("keeps initiative at 1 or more, and takes 6 off for surprise", () => {
    expect(rollInitiative(new Scripted(1), -3, false)).toBe(1);
    expect(rollInitiative(new Scripted(4), 2, false)).toBe(6);
    expect(rollInitiative(new Scripted(6), 0, true)).toBe(0);
    expect(rollInitiative(new Scripted(6), 3, true)).toBe(3);
  });

  it("surprises on a roll of 1 or 2, and not at all when both sides manage it", () => {
    expect(rollSurprise(new Scripted(2, 3))).toBe("monsters");
    expect(rollSurprise(new Scripted(5, 1))).toBe("party");
    expect(rollSurprise(new Scripted(1, 1))).toBeUndefined();
    expect(rollSurprise(new Scripted(4, 4))).toBeUndefined();
  });

  it("gives a second attack every other round to three half attacks", () => {
    expect([1, 2, 3, 4].map((r) => attacksInRound(2, r))).toEqual([1, 1, 1, 1]);
    expect([1, 2, 3, 4].map((r) => attacksInRound(3, r))).toEqual([1, 2, 1, 2]);
  });

  it("puts the third attacker at the rear unless the three stand together", () => {
    const west = { x: 0, y: 1 };
    const east = { x: 2, y: 1 };
    expect(strikesRear([west])).toBe(false);
    expect(strikesRear([west, east])).toBe(false);
    expect(strikesRear([west, east, { x: 1, y: 0 }])).toBe(true);
    expect(strikesRear([{ x: 0, y: 0 }, { x: 1, y: 0 }, west])).toBe(false);
    expect(strikesRear([{ x: 0, y: 0 }, { x: 1, y: 0 }, west, { x: 0, y: 2 }])).toBe(true);
  });

  it("multiplies a backstab by the thief's level band", () => {
    expect([1, 4, 5, 8, 9, 12, 13].map(backstabMultiplier)).toEqual([2, 2, 3, 3, 4, 4, 5]);
  });

  it("measures 12 west and 5 south as 14 squares", () => {
    expect(distance({ x: 12, y: 0 }, { x: 0, y: 5 })).toBe(14);
    expect(adjacent({ x: 1, y: 1 }, { x: 2, y: 2 })).toBe(true);
    expect(adjacent({ x: 1, y: 1 }, { x: 1, y: 1 })).toBe(false);
    expect(directionTo({ x: 5, y: 5 }, { x: 2, y: 5 })).toBe(6);
    expect(directionTo({ x: 5, y: 5 }, { x: 7, y: 3 })).toBe(1);
  });
});

describe("what gear does to a character", () => {
  const gear = (g: Gear, over: Partial<Character> = {}) => hero("X", ["fighter"], { gear: g, ...over });

  it("works out armour class from armour, shield and dexterity", () => {
    expect(armourClass(hero("X"))).toBe(10);
    // The goblin guard of the bestiary: studded leather and shield, AC 6, 9 from behind.
    const guard = gear({ armour: "studded-leather", shield: true });
    expect(armourClass(guard)).toBe(6);
    expect(armourClassRear(guard)).toBe(9);
    const nimble = gear({ armour: "chain-mail", shield: true }, { abilities: { ...hero("X").abilities, dex: 17 } });
    expect(armourClass(nimble)).toBe(1);
    expect(armourClassRear(nimble)).toBe(7);
  });

  it("leaves the shield off when the weapon needs both hands", () => {
    expect(armourClass(gear({ weapon: "two-handed-sword", shield: true }))).toBe(10);
  });

  it("shows the readied weapon's damage with the strength bonus", () => {
    expect(damageText(hero("X"))).toBe("1D2");
    expect(damageText(gear({ weapon: "long-sword" }, { abilities: { ...hero("X").abilities, str: 17 } }))).toBe("1D8+1");
    expect(damageText(gear({ weapon: "mace" }))).toBe("1D6+1");
  });

  it("slows a character down in heavy armour", () => {
    expect(movement(hero("X"))).toBe(12);
    expect(movement(gear({ armour: "leather" }))).toBe(12);
    expect(movement(gear({ armour: "chain-mail" }))).toBe(9);
    expect(movement(gear({ armour: "plate-mail" }))).toBe(6);
  });
});

describe("turn order", () => {
  it("lets the highest initiative act first and starts a new round when all have acted", () => {
    const a = hero("A");
    const b = hero("B");
    const { fight: f, rng, all } = fight([[a, 1, 1], [b, 1, 3], ["goblin", 8, 2]], [2, 5, 3]);
    expect(f.next()).toBe(all[1]);
    f.quit(all[1]!);
    expect(f.next()).toBe(all[2]);
    f.quit(all[2]!);
    expect(f.next()).toBe(all[0]);
    f.quit(all[0]!);
    expect(f.round).toBe(1);
    rng.push(6, 1, 1);
    expect(f.next()).toBe(all[0]);
    expect(f.round).toBe(2);
    expect(f.minutes).toBe(1);
  });

  it("adds the dexterity adjustment to the roll", () => {
    const quick = hero("QUICK", ["thief"], { abilities: { ...hero("X").abilities, dex: 18 } });
    const { fight: f, all } = fight([[hero("SLOW"), 1, 1], [quick, 1, 3], ["goblin", 8, 2]], [5, 3, 4]);
    expect(f.next()).toBe(all[1]);
    expect(all[1]!.initiative).toBe(6);
  });

  it("breaks a tie with 1d100, and gives an equal roll to the one further down the list", () => {
    const { fight: f, all } = fight([[hero("A"), 1, 1], ["goblin", 8, 2]], [4, 4, 50, 50]);
    expect(f.next()).toBe(all[1]);
    const again = fight([[hero("A"), 1, 1], ["goblin", 8, 2]], [4, 4, 51, 50]);
    expect(again.fight.next()).toBe(again.all[0]);
  });

  it("keeps a surprised side from acting in the first round", () => {
    const { fight: f, rng, all } = fight([[hero("A"), 1, 1], ["goblin", 8, 2]], [6, 1], { surprised: "party" });
    expect(f.next()).toBe(all[1]);
    f.quit(all[1]!);
    rng.push(6, 1);
    expect(f.next()).toBe(all[0]);
    expect(f.round).toBe(2);
  });

  it("moves a delaying combatant to the end of the round", () => {
    const { fight: f, all } = fight([[hero("A"), 1, 1], [hero("B"), 1, 3], ["goblin", 8, 2]], [6, 4, 2]);
    const [a, b, goblin] = all as [Combatant, Combatant, Combatant];
    expect(f.next()).toBe(a);
    f.delay(a);
    expect(f.next()).toBe(b);
    f.quit(b);
    expect(f.next()).toBe(goblin);
    f.quit(goblin);
    expect(f.next()).toBe(a);
    expect(f.round).toBe(1);
  });
});

describe("movement", () => {
  it("charges 1 for a straight step and 1.5 for a diagonal one", () => {
    const { fight: f, all } = fight([[hero("A"), 1, 1], ["goblin", 8, 4]], [6, 1]);
    const a = f.next()!;
    expect(a).toBe(all[0]);
    expect(a.moveLeft).toBe(24);
    expect(f.step(a, 2)).toBe("moved");
    expect(a.moveLeft).toBe(22);
    expect(f.step(a, 3)).toBe("moved");
    expect([a.x, a.y, a.moveLeft]).toEqual([3, 2, 19]);
  });

  it("stops at walls, allies and the edge, and when movement runs out", () => {
    const rows = ["...#......", "..........", ".........."];
    const slow = hero("A", ["fighter"], { gear: { armour: "plate-mail" } });
    const { fight: f } = fight([[slow, 2, 0], [hero("B"), 2, 1], ["goblin", 9, 2]], [6, 1, 1], {}, rows);
    const a = f.next()!;
    expect(f.step(a, 2)).toBe("wall");
    expect(f.step(a, 4)).toBe("ally");
    expect(f.step(a, 0)).toBe("edge");
    expect([a.x, a.y, a.moveLeft]).toEqual([2, 0, 12]);
    // Plate mail leaves 6 squares: four diagonals.
    a.x = 4;
    for (const dir of [3, 1, 3, 1] as const) expect(f.step(a, dir)).toBe("moved");
    expect(a.moveLeft).toBe(0);
    expect(f.step(a, 2)).toBe("tired");
  });

  it("attacks by walking into an enemy", () => {
    const { fight: f, rng, all } = fight([[hero("A"), 1, 1], ["goblin", 2, 1]], [6, 1]);
    const a = f.next()!;
    rng.push(14, 2);
    expect(f.step(a, 2)).toBe("attacked");
    const [blow] = attacks(f.drain());
    expect(blow).toMatchObject({ attacker: a, defender: all[1], kind: "normal", hit: true, damage: 2, outcome: "none" });
    expect(all[1]!.hp).toBe(2);
    expect([a.x, a.y]).toEqual([1, 1]);
    // With its one attack used, the turn is over.
    expect(a.initiative).toBe(0);
  });

  it("gives an enemy a blow at the back of someone who walks away from it", () => {
    const shielded = hero("A", ["fighter"], { gear: { armour: "chain-mail", shield: true } });
    const { fight: f, rng, all } = fight([[shielded, 1, 1], ["goblin", 2, 1]], [6, 1]);
    const a = f.next()!;
    expect(a.ac).toBe(4);
    expect(a.acRear).toBe(7);
    // Sidestepping stays beside the goblin: no blow.
    expect(f.step(a, 0)).toBe("moved");
    expect(attacks(f.drain())).toHaveLength(0);
    // Stepping away: the goblin (THAC0 19) needs 12 against the back, which a 12 is.
    rng.push(12, 3);
    expect(f.step(a, 6)).toBe("moved");
    const [blow] = attacks(f.drain());
    expect(blow).toMatchObject({ attacker: all[1], kind: "behind", hit: true, damage: 3 });
    expect(a.hp).toBe(7);
  });

  it("lets a guarding combatant strike the first enemy that comes alongside", () => {
    const { fight: f, rng, all } = fight([[hero("A"), 1, 1], ["goblin", 4, 1]], [6, 1]);
    const [a, goblin] = all as [Combatant, Combatant];
    f.next();
    f.guard(a);
    expect(f.next()).toBe(goblin);
    expect(f.step(goblin, 6)).toBe("moved");
    expect(attacks(f.drain())).toHaveLength(0);
    rng.push(20, 2);
    expect(f.step(goblin, 6)).toBe("moved");
    const [blow] = attacks(f.drain());
    expect(blow).toMatchObject({ attacker: a, defender: goblin, kind: "normal", hit: true });
    expect(a.guarding).toBe(false);
  });
});

describe("blows", () => {
  it("misses when the roll falls short", () => {
    const { fight: f, rng, all } = fight([[hero("A"), 1, 1], ["goblin", 2, 1]], [6, 1]);
    const a = f.next()!;
    // THAC0 20 against the goblin's AC 6 needs 14.
    rng.push(13);
    f.attack(a, all[1]!);
    expect(attacks(f.drain())[0]).toMatchObject({ hit: false, damage: 0 });
    expect(all[1]!.hp).toBe(4);
    expect(a.initiative).toBe(0);
  });

  it("refuses an attack on someone out of reach", () => {
    const { fight: f, all } = fight([[hero("A"), 1, 1], ["goblin", 4, 1]], [6, 1]);
    expect(f.attack(f.next()!, all[1]!)).toBe(false);
  });

  it("attacks an ally only when told to", () => {
    const { fight: f, rng, all } = fight([[hero("A"), 1, 1], [hero("B"), 2, 1], ["goblin", 8, 4]], [6, 2, 1]);
    const [a, b] = all as [Combatant, Combatant];
    f.next();
    expect(f.step(a, 2)).toBe("ally");
    expect(f.attack(a, b)).toBe(false);
    rng.push(20, 2);
    expect(f.attack(a, b, true)).toBe(true);
    expect(b.hp).toBe(8);
  });

  it("adds strength to the damage and takes a monster at 0 hit points off the map", () => {
    const strong = hero("A", ["fighter"], {
      abilities: { ...hero("X").abilities, str: 18 },
      gear: { weapon: "long-sword" },
    });
    const { fight: f, rng, all } = fight([[strong, 1, 1], ["goblin", 2, 1], ["goblin", 8, 4]], [6, 1, 1]);
    const a = f.next()!;
    rng.push(13, 2); // 18 strength: THAC0 19, and 1d8+2
    f.attack(a, all[1]!);
    expect(attacks(f.drain())[0]).toMatchObject({ hit: true, damage: 4, outcome: "down" });
    expect(all[1]!.state).toBe("unconscious");
    expect(f.at(2, 1)).toBeUndefined();
    expect(f.result).toBeUndefined();
  });

  it("strikes the rear with the third attacker from the far side", () => {
    const party: Entry[] = [[hero("A"), 4, 2], [hero("B"), 6, 2], [hero("C"), 5, 1]];
    const { fight: f, rng, all } = fight([...party, ["orc", 5, 2]], [6, 5, 4, 1]);
    const orc = all[3]!;
    const kinds: string[] = [];
    for (const c of all.slice(0, 3)) {
      expect(f.next()).toBe(c);
      rng.push(2);
      f.attack(c, orc);
      kinds.push(attacks(f.drain())[0]!.kind);
    }
    expect(kinds).toEqual(["normal", "normal", "behind"]);
  });

  it("uses the rear armour class for a blow from behind", () => {
    const party: Entry[] = [[hero("A"), 4, 2], [hero("B"), 6, 2], [hero("C"), 5, 1]];
    const { fight: f, rng, all } = fight([...party, ["orc", 5, 2]], [6, 5, 4, 1]);
    const [a, b, c, orc] = all as [Combatant, Combatant, Combatant, Combatant];
    // The orc is AC 6, 8 from behind: 12 misses its front and hits its back.
    f.next();
    rng.push(12);
    f.attack(a, orc);
    f.next();
    rng.push(12);
    f.attack(b, orc);
    f.next();
    rng.push(12, 1);
    f.attack(c, orc);
    expect(attacks(f.drain()).map((e) => e.hit)).toEqual([false, false, true]);
  });

  it("lets a thief backstab from opposite an ally once two allies have attacked", () => {
    const thief = hero("T", ["thief"], { gear: { weapon: "short-sword", armour: "leather" } });
    const party: Entry[] = [[hero("A"), 4, 2], [hero("B"), 5, 1], [thief, 6, 2]];
    const { fight: f, rng, all } = fight([...party, ["orc", 5, 2]], [6, 5, 4, 1]);
    const [a, b, t, orc] = all as [Combatant, Combatant, Combatant, Combatant];
    f.next();
    rng.push(2);
    f.attack(a, orc);
    f.next();
    rng.push(2);
    f.attack(b, orc);
    f.next();
    // Thief THAC0 21, less 2, against the rear AC 8: 11 hits. 1d6 doubled.
    rng.push(11, 2);
    f.attack(t, orc);
    const blow = attacks(f.drain())[2]!;
    expect(blow).toMatchObject({ kind: "backstab", hit: true, damage: 4 });
    expect(orc.hp).toBe(1);
  });

  it("does not backstab once the enemy has acted", () => {
    const thief = hero("T", ["thief"], { gear: { weapon: "short-sword", armour: "leather" } });
    const party: Entry[] = [[hero("A"), 4, 2], [hero("B"), 5, 1], [thief, 6, 2]];
    const { fight: f, rng, all } = fight([...party, ["orc", 5, 2]], [6, 5, 1, 4]);
    const [a, b, t, orc] = all as [Combatant, Combatant, Combatant, Combatant];
    f.next();
    rng.push(2);
    f.attack(a, orc);
    f.next();
    rng.push(2);
    f.attack(b, orc);
    expect(f.next()).toBe(orc);
    f.quit(orc);
    expect(f.next()).toBe(t);
    rng.push(2);
    f.attack(t, orc);
    expect(attacks(f.drain())[2]!.kind).toBe("behind");
  });

  it("does not backstab in heavy armour", () => {
    const thief = hero("T", ["fighter", "thief"], { gear: { weapon: "short-sword", armour: "chain-mail" } });
    expect(fromCharacter(1, thief).canBackstab).toBe(false);
  });

  it("sweeps through weak enemies with a fighter of level 2 or more", () => {
    const veteran = hero("A", ["fighter"], { levels: [3] });
    const foes: Entry[] = [["kobold", 2, 0], ["kobold", 2, 1], ["kobold", 2, 2], ["kobold", 0, 1], ["kobold", 9, 4]];
    const { fight: f, rng, all } = fight([[veteran, 1, 1], ...foes], [6, 1, 1, 1, 1, 1]);
    const a = f.next()!;
    rng.push(2, 2, 2);
    f.attack(a, all[2]!);
    const events = f.drain();
    expect(events.some((e) => e.type === "sweep")).toBe(true);
    expect(attacks(events).map((e) => e.defender)).toEqual([all[2], all[1], all[3]]);
    expect(a.initiative).toBe(0);
  });

  it("fells a helpless defender with one blow", () => {
    // Only the goblin rolls for initiative: a helpless combatant gets none.
    const { fight: f, rng, all } = fight([[hero("A"), 1, 1], ["goblin", 2, 1]], [6]);
    const [a, goblin] = all as [Combatant, Combatant];
    a.helpless = true;
    expect(f.next()).toBe(goblin);
    f.attack(goblin, a);
    expect(attacks(f.drain())[0]).toMatchObject({ kind: "helpless", hit: true, outcome: "dying" });
    expect(a.hp).toBe(-5);
    expect(rng.left).toBe(0);
    expect(f.result).toBe("lost");
  });
});

describe("going down", () => {
  /** A goblin beside A hits for `damage`; B stands apart. */
  function wounded(hp: number, damage: number): Setup {
    const s = fight([[hero("A", ["fighter"], { hp }), 1, 1], [hero("B"), 8, 4], ["goblin", 2, 1]], [1, 2, 6]);
    const goblin = s.fight.next()!;
    s.rng.push(20, damage);
    s.fight.attack(goblin, s.all[0]!);
    return s;
  }

  it("leaves a character at exactly 0 unconscious and off the map", () => {
    const { fight: f, all } = wounded(4, 4);
    expect(attacks(f.drain())[0]!.outcome).toBe("down");
    expect(all[0]).toMatchObject({ hp: 0, state: "unconscious" });
    expect(f.at(1, 1)).toBeUndefined();
    expect(f.someoneDying).toBe(false);
  });

  it("makes a character below 0 lose a hit point a round until it dies at -10", () => {
    const { fight: f, rng, all } = wounded(2, 5);
    const [a, b, goblin] = all as [Combatant, Combatant, Combatant];
    expect(a).toMatchObject({ hp: -3, state: "dying" });
    expect(f.someoneDying).toBe(true);
    for (let hp = -4; hp >= -10; hp--) {
      // Everyone left passes the round.
      for (let c = f.next(); c && f.round === -3 - hp; c = f.next()) f.quit(c);
      expect(a.hp).toBe(hp);
      rng.push(1, 1);
      f.quit(f.current!);
    }
    expect(a.state).toBe("dead");
    expect(b.state).toBe("active");
    expect(goblin.state).toBe("active");
  });

  it("stops the bleeding with a bandage from anywhere, which ends the turn", () => {
    const { fight: f, all } = wounded(2, 5);
    const [a, b] = all as [Combatant, Combatant];
    expect(f.next()).toBe(b);
    expect(f.bandage(b)).toBe(true);
    expect(a).toMatchObject({ hp: 0, state: "unconscious" });
    expect(b.initiative).toBe(0);
    expect(f.bandage(b)).toBe(false);
  });

  it("bandages everyone who is dying at once", () => {
    const party: Entry[] = [[hero("A"), 1, 1], [hero("B"), 3, 1], [hero("C"), 8, 4]];
    const { fight: f, all } = fight([...party, ["goblin", 2, 1]], [1, 1, 6, 2]);
    const [a, b, c] = all as [Combatant, Combatant, Combatant];
    for (const down of [a, b]) Object.assign(down, { hp: -4, state: "dying" });
    expect(f.next()).toBe(c);
    f.bandage(c);
    expect([a.state, b.state, a.hp, b.hp]).toEqual(["unconscious", "unconscious", 0, 0]);
  });

  it("wins only when the round ends, and can be played on after that", () => {
    const armed = hero("A", ["fighter"], { gear: { weapon: "long-sword" } });
    const { fight: f, rng, all } = fight([[armed, 1, 1], [hero("B"), 8, 4], ["kobold", 2, 1]], [6, 3, 1]);
    const [a, b, kobold] = all as [Combatant, Combatant, Combatant];
    expect(f.next()).toBe(a);
    rng.push(20, 8);
    f.attack(a, kobold);
    expect(kobold.state).not.toBe("active");
    expect(f.result).toBeUndefined();
    expect(f.next()).toBe(b);
    f.quit(b);
    expect(f.next()).toBeUndefined();
    expect(f.result).toBe("won");
    expect(f.round).toBe(1);
    // CONTINUE BATTLE: another round with nobody to fight, then won again.
    f.resume();
    rng.push(6, 3);
    expect(f.next()).toBe(a);
    expect(f.round).toBe(2);
    f.quit(a);
    f.quit(f.next()!);
    expect(f.next()).toBeUndefined();
    expect(f.result).toBe("won");
  });

  it("is lost when nobody in the party is left standing", () => {
    const { fight: f, rng } = fight([[hero("A", ["fighter"], { hp: 1 }), 1, 1], ["goblin", 2, 1]], [1, 6]);
    const goblin = f.next()!;
    rng.push(20, 6);
    f.attack(goblin, f.combatants[0]!);
    expect(f.result).toBe("lost");
    expect(f.next()).toBeUndefined();
  });
});

describe("the end of a fight", () => {
  it("shares the experience among the party members who are OK", () => {
    const a = hero("A", ["fighter"], { abilities: { ...hero("X").abilities, str: 16 } });
    const b = hero("B", ["cleric"], { hp: 1 });
    const c = hero("C", ["fighter", "thief"], { abilities: { ...hero("X").abilities, str: 18, dex: 18 } });
    const { fight: f, rng, all } = fight([[a, 1, 1], [b, 3, 1], [c, 8, 4], ["orc", 2, 1], ["orc", 2, 2]], [5, 1, 1, 6, 1]);
    const [ca, cb, , orc1, orc2] = all as [Combatant, Combatant, Combatant, Combatant, Combatant];
    expect(f.next()).toBe(orc1);
    rng.push(20, 3);
    f.attack(orc1, cb);
    expect(cb.state).toBe("dying");
    expect(f.next()).toBe(ca);
    rng.push(20, 2);
    f.attack(ca, orc1);
    // Finish the orcs off by hand: the test is about the sharing.
    orc1.hp = 1;
    orc2.hp = 1;
    for (const orc of [orc1, orc2]) {
      for (let who = f.next(); who !== ca; who = f.next()) f.quit(who!);
      rng.push(20, 2);
      f.attack(ca, orc);
    }
    // The fight is not over until the round is: C still gets a turn.
    expect(f.cleared).toBe(true);
    expect(f.result).toBeUndefined();
    for (let who = f.next(); who; who = f.next()) f.quit(who);
    expect(f.result).toBe("won");

    const award = f.settle();
    // Two orcs at 16 each, shared by the two who are still on their feet. [C64]
    expect(award).toMatchObject({ total: 32, share: 16 });
    expect(a.exp).toBe(17); // strength 16: a tenth more
    expect(b.exp).toBe(0);
    expect(b).toMatchObject({ hp: 0, status: "unconscious" });
    expect(c.exp).toBe(16); // two classes: no bonus
    expect(a.status).toBe("okay");
  });

  it("gives the bonus only to a single class with 16 in its prime score", () => {
    const scores = hero("X").abilities;
    expect(experienceGain(hero("A", ["magic-user"], { abilities: { ...scores, int: 16 } }), 100)).toBe(110);
    expect(experienceGain(hero("A", ["magic-user"], { abilities: { ...scores, int: 15, str: 18 } }), 100)).toBe(100);
    expect(experienceGain(hero("A", ["cleric", "fighter"], { abilities: { ...scores, wis: 18, str: 18 } }), 100)).toBe(100);
  });

  it("plays a whole fight the same way twice from one seed", () => {
    const play = (seed: number) => {
      const party = demoParty();
      const all = [
        ...party.map((ch, i) => Object.assign(fromCharacter(i + 1, ch), { x: 2 + (i % 3), y: 1 + Math.floor(i / 3) })),
        ...[0, 1, 2, 3].map((i) => Object.assign(fromMonster(10 + i, MONSTERS.goblin), { x: 8, y: i })),
      ];
      const f = new Combat(fieldFromText(OPEN), all, new Rng(seed));
      const log: string[] = [];
      for (let c = f.next(), turns = 0; c && turns < 500; c = f.next(), turns++) {
        monsterTurn(f, c);
        for (const e of attacks(f.drain())) log.push(`${e.attacker.name}>${e.defender.name}:${e.hit ? e.damage : "-"}`);
      }
      return { result: f.result, log, hp: party.map((ch) => (f.settle(), ch.hp)) };
    };
    const first = play(7);
    expect(first.result).toBeDefined();
    expect(first.log.length).toBeGreaterThan(3);
    expect(play(7)).toEqual(first);
    expect(play(8).log).not.toEqual(first.log);
  });
});
