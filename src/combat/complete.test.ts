import { describe, expect, it } from "vitest";
import { MISSILES, rangePenalty } from "../rules/items";
import { characterSaves, classSaves, savePasses } from "../rules/saves";
import { SPELLS, castingDelay, knownSpells, spellSlots, spellsOf } from "../rules/spells";
import { turnOutcome, turnsMany } from "../rules/turning";
import { computerAct, computerTurn } from "./ai";
import { blob, blobOn, bolt, cloud } from "./area";
import { adjacent, fieldFromText } from "./battlefield";
import { has, isHelpless, movementOf } from "./combatant";
import { chooseTarget } from "./magic";
import { type Scripted, eventsOf, fight, hero, notesOn } from "./testkit";

describe("missile weapons", () => {
  it("adds 2 to THAC0 at medium range and 5 at long, and has no shot beyond that", () => {
    const bow = MISSILES["short-bow"];
    expect(rangePenalty(bow, 5)).toBe(0);
    expect(rangePenalty(bow, 6)).toBe(2);
    expect(rangePenalty(bow, 11)).toBe(5);
    expect(rangePenalty(bow, 16)).toBeUndefined();
  });

  it("looses a bow twice in a round, with the range counted, and that ends the turn", () => {
    const archer = hero("ARCHER", ["fighter"], { gear: { weapon: "long-sword", missile: "short-bow", ammo: 20 } });
    // Eight squares off is medium range: THAC0 22 against the orc's armour class 6 needs 16.
    const { fight: f, all } = fight([[archer, 0, 2], ["orc", 8, 2]], [6, 1, 16, 2, 15]);
    const [a, orc] = all as [(typeof all)[0], (typeof all)[0]];
    expect(f.next()).toBe(a);
    expect(f.shotBlocked(a, orc)).toBeUndefined();
    expect(f.shoot(a, orc)).toBe(true);
    const shots = eventsOf(f.drain(), "attack");
    expect(shots.map((s) => [s.missile, s.hit, s.damage])).toEqual([
      [true, true, 2],
      [true, false, 0],
    ]);
    expect(orc.hp).toBe(3);
    expect(a.ammo).toBe(18);
    expect(a.initiative).toBe(0);
  });

  it("cannot use a launcher with an enemy alongside, nor shoot through a wall or out of range", () => {
    const archer = hero("ARCHER", ["fighter"], { gear: { missile: "short-bow", ammo: 5 } });
    const rows = ["....................", "..........#.........", "...................."];
    const { fight: f, all } = fight([[archer, 0, 1], ["kobold", 1, 1], ["kobold", 12, 1], ["kobold", 19, 0]], [6, 1, 1, 1], {}, rows);
    const [a, near, hidden, far] = all as [(typeof all)[0], (typeof all)[0], (typeof all)[0], (typeof all)[0]];
    f.next();
    expect(f.shotBlocked(a, hidden)).toBe("engaged");
    near.state = "dead";
    expect(f.shotBlocked(a, hidden)).toBe("unseen");
    expect(f.shotBlocked(a, far)).toBe("range");
    a.ammo = 0;
    expect(f.shotBlocked(a, far)).toBe("unarmed");
  });

  it("throws three darts a round, and they may be thrown with an enemy alongside", () => {
    const thrower = hero("DART", ["magic-user"], { gear: { missile: "dart", ammo: 12 } });
    const { fight: f, all } = fight([[thrower, 0, 2], ["ogre", 1, 2]], [6, 1, 2, 2, 2]);
    const [a, ogre] = all as [(typeof all)[0], (typeof all)[0]];
    f.next();
    expect(f.shotBlocked(a, ogre)).toBeUndefined();
    f.shoot(a, ogre);
    expect(eventsOf(f.drain(), "attack")).toHaveLength(3);
    expect(a.ammo).toBe(9);
  });

  it("halves an arrow's damage against a skeleton, but not a sling stone's", () => {
    const archer = hero("ARCHER", ["fighter"], { gear: { missile: "short-bow", ammo: 5 } });
    const slinger = hero("SLING", ["cleric"], { gear: { missile: "sling", ammo: 5 } });
    const one = fight([[archer, 0, 2], ["zombie", 3, 2], ["skeleton", 4, 2]], [6, 1, 1, 20, 5]);
    one.fight.next();
    one.fight.shoot(one.all[0]!, one.all[2]!);
    expect(eventsOf(one.fight.drain(), "attack")[0]!.damage).toBe(2);
    const two = fight([[slinger, 0, 2], ["skeleton", 4, 2]], [6, 1, 20, 3]);
    two.fight.next();
    two.fight.shoot(two.all[0]!, two.all[1]!);
    // A sling stone does 1d4+1.
    expect(eventsOf(two.fight.drain(), "attack")[0]!.damage).toBe(4);
  });
});

describe("the areas of spells", () => {
  it("makes blobs of 9, 21 and 37 squares", () => {
    expect(blob({ x: 5, y: 5 }, 3)).toHaveLength(9);
    expect(blob({ x: 5, y: 5 }, 5)).toHaveLength(21);
    expect(blob({ x: 5, y: 5 }, 7)).toHaveLength(37);
    // The corners of the square round a blob of five are not part of it.
    expect(blob({ x: 5, y: 5 }, 5).some((p) => p.x === 3 && p.y === 3)).toBe(false);
  });

  it("keeps an area out of squares behind a wall", () => {
    const field = fieldFromText([".....", "..#..", ".....", ".....", "....."]);
    const squares = blobOn(field, { x: 2, y: 2 }, 5);
    expect(squares.some((p) => p.x === 2 && p.y === 1)).toBe(false);
    expect(squares.some((p) => p.x === 2 && p.y === 0)).toBe(false);
    expect(squares.some((p) => p.x === 2 && p.y === 4)).toBe(true);
  });

  it("lays a stinking cloud two by two from its top left square", () => {
    const field = fieldFromText(["....", "....", "...."]);
    expect(cloud(field, { x: 1, y: 1 })).toEqual([
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ]);
  });

  it("runs a lightning bolt eight squares on from its target and sends it back off a wall", () => {
    const open = fieldFromText(["...................."]);
    const straight = bolt(open, { x: 0, y: 0 }, { x: 3, y: 0 }, 8);
    expect(straight).toHaveLength(9);
    expect(straight[8]).toEqual({ x: 11, y: 0 });
    const walled = fieldFromText(["......#............."]);
    const back = bolt(walled, { x: 0, y: 0 }, { x: 3, y: 0 }, 8);
    // Out to the square before the wall, then back over the target towards the caster.
    expect(back.filter((p) => p.x === 3)).toHaveLength(2);
    expect(back.some((p) => p.x >= 6)).toBe(false);
    expect(back[back.length - 1]!.x).toBeLessThan(3);
  });
});

describe("the tables of magic", () => {
  it("lists the spells of each class and level", () => {
    expect(spellsOf("cleric", 1)).toHaveLength(8);
    expect(spellsOf("cleric", 2)).toHaveLength(7);
    expect(spellsOf("cleric", 3)).toHaveLength(9);
    expect(spellsOf("magic-user", 1)).toHaveLength(13);
    expect(spellsOf("magic-user", 2)).toHaveLength(7);
    expect(spellsOf("magic-user", 3)).toHaveLength(11);
  });

  it("takes a third of the casting time as the delay", () => {
    expect(castingDelay(SPELLS["m-sleep"])).toBe(0);
    expect(castingDelay(SPELLS["m-fireball"])).toBe(1);
    expect(castingDelay(SPELLS["c-bless"])).toBe(3);
  });

  it("gives a level 1 magic-user one spell and a wise cleric bonus spells", () => {
    expect(spellSlots(hero("M", ["magic-user"]), "magic-user")).toEqual([1, 0, 0]);
    expect(spellSlots(hero("C", ["cleric"]), "cleric")).toEqual([1, 0, 0]);
    const wise = hero("C", ["cleric"], { abilities: { str: 10, int: 10, wis: 17, dex: 10, con: 10, cha: 10 } });
    // Bonus spells of a level only count once spells of that level can be cast.
    expect(spellSlots(wise, "cleric")).toEqual([3, 0, 0]);
    wise.levels = [5];
    expect(spellSlots(wise, "cleric")).toEqual([5, 5, 2]);
    expect(spellSlots(hero("F"), "cleric")).toEqual([0, 0, 0]);
  });

  it("knows every cleric spell of a castable level, and a magic-user's book", () => {
    expect(knownSpells(hero("C", ["cleric"])).map((s) => s.level)).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(knownSpells(hero("M", ["magic-user"])).map((s) => s.name)).toEqual(["DETECT MAGIC", "READ MAGIC", "SHIELD", "SLEEP"]);
  });

  it("reads saving throws off the class table and takes the best of several classes", () => {
    expect(classSaves("fighter", 1)).toEqual([14, 16, 15, 17, 17]);
    expect(classSaves("magic-user", 6)).toEqual([13, 9, 11, 13, 10]);
    expect(characterSaves(hero("X", ["fighter", "magic-user"]))).toEqual([14, 11, 13, 15, 12]);
    expect(savePasses(1, 2)).toBe(false);
    expect(savePasses(20, 30)).toBe(true);
    expect(savePasses(12, 14, 2)).toBe(true);
  });

  it("turns, destroys or fails by the cleric's level and the roll", () => {
    expect(turnOutcome("skeleton", 1, 9)).toBe("none");
    expect(turnOutcome("skeleton", 1, 10)).toBe("turned");
    expect(turnOutcome("skeleton", 4, 1)).toBe("turned");
    expect(turnOutcome("skeleton", 6, 1)).toBe("destroyed");
    expect(turnOutcome("vampire", 5, 20)).toBe("none");
    expect(turnsMany("skeleton", 8)).toBe(true);
    expect(turnsMany("zombie", 8)).toBe(false);
  });
});

describe("spells in a fight", () => {
  const mage = (over = {}) => hero("MAGE", ["magic-user"], { memorised: ["m-sleep", "m-magic-missile"], ...over });

  it("puts 4d4 points of creatures to sleep, and one blow fells a sleeper", () => {
    const { fight: f, all } = fight(
      [[mage(), 0, 2], ["kobold", 4, 2], ["kobold", 5, 2], ["skeleton", 4, 3]],
      [6, 1, 1, 1, /* 4d4 */ 1, 1, 1, 1],
    );
    const [m, k1, k2, bones] = all as [(typeof all)[0], (typeof all)[0], (typeof all)[0], (typeof all)[0]];
    expect(f.next()).toBe(m);
    expect(f.castable(m).map((s) => s.name)).toEqual(["SLEEP", "MAGIC MISSILE"]);
    expect(f.cast(m, "m-sleep", { at: { x: 4, y: 2 } })).toBe(true);
    const events = f.drain();
    expect(eventsOf(events, "cast")[0]).toMatchObject({ begun: false });
    expect(notesOn(events, k1)).toEqual(["FALLS ASLEEP"]);
    expect(isHelpless(k1) && isHelpless(k2)).toBe(true);
    // The undead do not sleep.
    expect(notesOn(events, bones)).toEqual(["IS UNAFFECTED"]);
    expect(m.spells).toEqual(["m-magic-missile"]);
    expect(m.initiative).toBe(0);
  });

  it("stops at the points rolled, taking the nearest to the middle first", () => {
    const { fight: f, all } = fight(
      [[mage(), 0, 2], ["hobgoblin", 4, 2], ["hobgoblin", 5, 2], ["hobgoblin", 3, 2]],
      [6, 1, 1, 1, 1, 1, 1, 1],
    );
    f.next();
    f.cast(all[0]!, "m-sleep", { at: { x: 4, y: 2 } });
    // Four points buy two hobgoblins of two hit dice, the one in the middle first.
    expect(isHelpless(all[1]!)).toBe(true);
    expect(all.slice(1).filter(isHelpless)).toHaveLength(2);
  });

  it("sends a magic missile that needs no roll to hit", () => {
    const { fight: f, all } = fight([[mage(), 0, 2], ["orc", 6, 2]], [6, 1, 3]);
    f.next();
    f.cast(all[0]!, "m-magic-missile", { targets: [all[1]!] });
    expect(eventsOf(f.drain(), "hurt")[0]).toMatchObject({ damage: 4, outcome: "none" });
    expect(all[1]!.hp).toBe(1);
  });

  it("holds a person who fails to save, harder to shake off for a single target", () => {
    const priest = hero("PRIEST", ["cleric"], { memorised: ["c-hold-person"] });
    // A lone target saves at 2 worse: the orc needs 17 and a roll of 18 comes to 16.
    const { fight: f, all } = fight([[priest, 0, 2], ["orc", 4, 2], ["skeleton", 5, 2]], [6, 1, 1]);
    f.next();
    f.cast(all[0]!, "c-hold-person", { targets: [all[1]!, all[2]!] });
    // Begun at 6, it goes off a segment later.
    expect(eventsOf(f.drain(), "cast")[0]).toMatchObject({ begun: true });
    (f.rng as Scripted).push(17);
    f.next();
    const events = f.drain();
    expect(notesOn(events, all[1]!)).toEqual(["IS HELD"]);
    expect(notesOn(events, all[2]!)).toEqual(["IS UNAFFECTED"]);
    expect(isHelpless(all[1]!)).toBe(true);
  });

  it("burns everyone in a fireball, half for those who save", () => {
    const wizard = mage({ levels: [5], memorised: ["m-fireball"] });
    const { fight: f, all } = fight([[wizard, 0, 2], ["ogre", 6, 2], ["ogre", 7, 2]], [6, 1, 1]);
    f.next();
    f.cast(all[0]!, "m-fireball", { at: { x: 6, y: 2 } });
    expect(eventsOf(f.drain(), "cast")[0]).toMatchObject({ begun: true });
    // 5d6 each: 4,4,4,4,4 = 20, saved (20) for 10; then 2,2,2,2,2 = 10, not saved (1).
    (f.rng as Scripted).push(4, 4, 4, 4, 4, 20, 2, 2, 2, 2, 2, 1);
    f.next();
    expect(eventsOf(f.drain(), "hurt").map((e) => e.damage)).toEqual([10, 10]);
    expect(all[1]!.hp).toBe(11);
  });

  it("loses a spell that is being cast when the caster is hurt", () => {
    const priest = hero("PRIEST", ["cleric"], { memorised: ["c-bless"] });
    const { fight: f, all } = fight([[priest, 2, 2], ["orc", 3, 2]], [6, 5]);
    const [p, orc] = all as [(typeof all)[0], (typeof all)[0]];
    expect(f.next()).toBe(p);
    f.cast(p, "c-bless", { at: { x: 2, y: 2 } });
    // A casting time of 10 is three segments: begun at 6, due at 3. The orc acts at 5.
    expect(p.initiative).toBe(3);
    expect(f.next()).toBe(orc);
    (f.rng as Scripted).push(20, 1);
    f.attack(orc, p);
    expect(notesOn(f.drain(), p)).toEqual(["LOSES THE SPELL"]);
    expect(p.casting).toBeUndefined();
    expect(p.spells).toEqual([]);
    expect(has(p, "bless")).toBe(false);
  });

  it("chokes those who fail against a stinking cloud and makes the others cough", () => {
    const wizard = mage({ levels: [3], memorised: ["m-stinking-cloud"] });
    const { fight: f, all } = fight([[wizard, 0, 2], ["orc", 3, 2], ["orc", 4, 2], ["zombie", 3, 3]], [6, 1, 1, 1, /* saves */ 1, 2, 20]);
    f.next();
    f.cast(all[0]!, "m-stinking-cloud", { at: { x: 3, y: 2 } });
    const events = f.drain();
    expect(notesOn(events, all[1]!)).toEqual(["CHOKES AND GAGS FROM NAUSEA"]);
    expect(notesOn(events, all[2]!)).toEqual(["STARTS TO COUGH"]);
    // The undead do not breathe.
    expect(notesOn(events, all[3]!)).toEqual([]);
    expect(isHelpless(all[1]!)).toBe(true);
    expect(f.canCastNow(all[2]!)).toBe(false);
    expect(f.inCloud({ x: 4, y: 3 })).toBe(true);
  });

  it("charms a person over to the caster's side; elves mostly shrug it off", () => {
    const wizard = mage({ memorised: ["m-charm-person", "m-charm-person"] });
    const elf = hero("ELF", ["fighter"], { race: "elf" });
    const { fight: f, all } = fight([[wizard, 0, 2], ["orc", 4, 2], ["orc", 5, 2]], [6, 1, 1, /* save */ 2]);
    f.next();
    f.cast(all[0]!, "m-charm-person", { targets: [all[1]!] });
    expect(notesOn(f.drain(), all[1]!)).toEqual(["IS CHARMED"]);
    expect(all[1]!.side).toBe("party");
    expect(f.enemiesOf(all[2]!)).toContain(all[1]!);
    // A blow from its own kind breaks the charm.
    all[2]!.attacksLeft = 1;
    (f.rng as Scripted).push(2);
    f.attack(all[2]!, all[1]!);
    expect(all[1]!.side).toBe("monsters");

    const other = fight([["mage-3", 0, 2], [elf, 4, 2]], [6, 1, /* resistance */ 90]);
    other.all[0]!.spells = ["m-charm-person"];
    other.fight.next();
    other.fight.cast(other.all[0]!, "m-charm-person", { targets: [other.all[1]!] });
    expect(notesOn(other.fight.drain(), other.all[1]!)).toEqual(["IS UNAFFECTED"]);
  });

  it("strikes twice with a lightning bolt that comes back off a wall", () => {
    const wizard = mage({ memorised: ["m-lightning-bolt"] });
    const rows = ["..........", "..........", "......#...", "..........", ".........."];
    const { fight: f, all } = fight([[wizard, 0, 2], ["ogre", 3, 2]], [6, 1], {}, rows);
    f.next();
    f.cast(all[0]!, "m-lightning-bolt", { at: { x: 3, y: 2 } });
    f.next();
    const hurt = eventsOf(f.drain(), "hurt");
    expect(hurt.filter((e) => e.who === all[1]!)).toHaveLength(2);
    // And it runs on to the one who cast it.
    expect(hurt.some((e) => e.who === all[0]!)).toBe(true);
  });

  it("heals with Cure Light Wounds and blesses those with no enemy alongside", () => {
    const priest = hero("PRIEST", ["cleric"], { memorised: ["c-cure-light-wounds", "c-bless"] });
    const hurt = hero("HURT", ["fighter"], { hp: 2 });
    const { fight: f, all } = fight([[priest, 1, 2], [hurt, 2, 2], ["kobold", 3, 2]], [6, 1, 1, /* 1d8 */ 5]);
    const [p, h] = all as [(typeof all)[0], (typeof all)[0]];
    f.next();
    f.cast(p, "c-cure-light-wounds", { targets: [h] });
    f.next();
    expect(h.hp).toBe(7);
    // Bless reaches both, but the fighter has a kobold beside it.
    p.spells = ["c-bless"];
    p.initiative = 1;
    f.cast(p, "c-bless", { at: { x: 1, y: 2 } });
    expect(has(p, "bless")).toBe(true);
    expect(has(h, "bless")).toBe(false);
  });

  it("doubles movement and attacks with haste, and ages the hasted by a year", () => {
    const wizard = mage({ memorised: ["m-haste"] });
    const { fight: f, all } = fight([[wizard, 1, 2], [hero("F"), 2, 2], ["kobold", 8, 2]], [1, 1, 1]);
    const age = all[1]!.character!.age;
    f.next();
    all[0]!.initiative = 1;
    f.cast(all[0]!, "m-haste", { at: { x: 1, y: 2 } });
    expect(movementOf(all[1]!)).toBe(24);
    expect(all[1]!.character!.age).toBe(age + 1);
  });

  it("writes spells used and magic that lasts back to the character", () => {
    const wizard = mage({ memorised: ["m-shield", "m-sleep"] });
    const { fight: f, all } = fight([[wizard, 0, 2], ["kobold", 1, 2]], [6, 1]);
    f.next();
    f.cast(all[0]!, "m-shield");
    all[1]!.state = "dead";
    f.next();
    f.settle();
    expect(wizard.memorised).toEqual(["m-sleep"]);
    expect(wizard.effects?.map((e) => e.kind)).toEqual(["shield"]);
  });
});

describe("turning undead", () => {
  it("turns 1d12 undead on one roll, and they run for the edge", () => {
    const priest = hero("PRIEST", ["cleric"]);
    const { fight: f, all } = fight([[priest, 1, 2], ["skeleton", 4, 2], ["skeleton", 5, 2], ["skeleton", 6, 2]], [6, 1, 1, 1, 10, 2]);
    const [p, s1, s2, s3] = all as [(typeof all)[0], (typeof all)[0], (typeof all)[0], (typeof all)[0]];
    f.next();
    expect(f.turnUndead(p)).toBe(true);
    expect([s1, s2, s3].map((s) => s.fleeing)).toEqual([true, true, false]);
    expect(notesOn(f.drain(), s1)).toEqual(["IS TURNED"]);
    // Once in a fight.
    expect(f.turnUndead(p)).toBe(false);
    s1.initiative = 1;
    s1.moveLeft = 24;
    computerTurn(f, s1);
    // It makes for the nearest edge, and may get away over it.
    expect(s1.y !== 2 || s1.state === "fled").toBe(true);
  });

  it("does nothing on a low roll, and destroys outright at a high level", () => {
    const novice = fight([[hero("PRIEST", ["cleric"]), 1, 2], ["zombie", 4, 2]], [6, 1, 12]);
    novice.fight.next();
    novice.fight.turnUndead(novice.all[0]!);
    expect(notesOn(novice.fight.drain(), novice.all[0]!)).toEqual(["TURNS UNDEAD...", "NOTHING HAPPENS..."]);

    const elder = fight([[hero("PRIEST", ["cleric"], { levels: [6] }), 1, 2], ["zombie", 4, 2]], [6, 1, 1, 3]);
    elder.fight.next();
    elder.fight.turnUndead(elder.all[0]!);
    expect(elder.all[1]!.state).toBe("dead");
    expect(notesOn(elder.fight.drain(), elder.all[1]!)).toEqual(["IS DESTROYED"]);
  });
});

describe("morale and running away", () => {
  it("breaks the monsters once they have lost their morale's share of hit points", () => {
    const { fight: f, all } = fight([[hero("F"), 1, 2], ["kobold", 4, 1], ["kobold", 4, 2], ["kobold", 4, 3], ["kobold", 5, 2]], [6, 1, 1, 1, 1], {
      morale: 50,
    });
    f.next();
    all[1]!.state = "dead";
    f.quit(all[0]!);
    for (const k of all.slice(2)) f.quit(k);
    f.next();
    expect(f.broken).toBe(false);
    all[2]!.state = "dead";
    for (const c of all) if (c.state === "active") f.quit(c);
    f.next();
    expect(f.broken).toBe(true);
    // A kobold cannot outrun the fighter, and has wits enough to give up.
    const kobold = all[3]!;
    kobold.initiative = 1;
    expect(computerAct(f, kobold)).toBe("done");
    expect(kobold.state).toBe("surrendered");
    expect(notesOn(f.drain(), kobold)).toEqual(["SURRENDERS"]);
  });

  it("counts those who surrender for experience, but not those who get away", () => {
    const slow = hero("F", ["fighter"], { gear: { armour: "plate-mail" } });
    const { fight: f, all } = fight([[slow, 1, 2], ["skeleton", 8, 2], ["kobold", 4, 2]], [6, 1, 1], { morale: 0 });
    f.next();
    for (const c of all) f.quit(c);
    f.next();
    expect(f.broken).toBe(true);
    const [, bones, kobold] = all as [(typeof all)[0], (typeof all)[0], (typeof all)[0]];
    // The skeleton is twice as fast as a fighter in plate: it runs, and gets away over the edge.
    bones.initiative = 1;
    bones.moveLeft = 24;
    computerTurn(f, bones);
    expect(bones.state).toBe("fled");
    expect(notesOn(f.drain(), bones)).toEqual(["FLEES IN PANIC", "GOT AWAY"]);
    kobold.initiative = 1;
    computerTurn(f, kobold);
    expect(kobold.state).toBe("surrendered");
    for (const c of all) f.quit(c);
    f.next();
    expect(f.result).toBe("won");
    expect(f.settle().total).toBe(8);
  });

  it("lets the faster get away over the edge, and holds the slower", () => {
    const quick = hero("QUICK");
    const slow = hero("SLOW", ["fighter"], { gear: { armour: "plate-mail" } });
    const { fight: f, all } = fight([[quick, 0, 1], [slow, 0, 3], ["goblin", 5, 2]], [6, 5, 1]);
    const [q, s] = all as [(typeof all)[0], (typeof all)[0]];
    f.next();
    expect(f.step(q, 6)).toBe("edge");
    expect(f.flee(q)).toBe(true);
    expect(q.state).toBe("fled");
    expect(f.result).toBeUndefined();
    f.next();
    expect(f.flee(s)).toBe(false);
    expect(notesOn(f.drain(), s)).toEqual(["ESCAPE IS BLOCKED"]);
    expect(s.initiative).toBe(0);
  });

  it("ends a fight the whole party has run from, and those left lying are gone for good", () => {
    const runner = hero("RUNNER");
    const down = hero("DOWN");
    const { fight: f, all } = fight([[runner, 0, 1], [down, 3, 3], ["kobold", 5, 2]], [6, 5, 1]);
    all[1]!.state = "unconscious";
    all[1]!.hp = 0;
    f.next();
    f.flee(all[0]!);
    expect(f.result).toBe("fled");
    const award = f.settle();
    expect(award.share).toBe(0);
    expect(runner.status).toBe("okay");
    expect(down.status).toBe("gone");
  });

  it("always gets away from enemies that cannot see the one leaving", () => {
    const slow = hero("SLOW", ["fighter"], { gear: { armour: "plate-mail" } });
    const rows = ["...#......", "...#......", "...#......"];
    const { fight: f, all } = fight([[slow, 0, 1], ["goblin", 6, 1]], [6, 1], {}, rows);
    f.next();
    expect(f.flee(all[0]!)).toBe(true);
  });
});

describe("the computer's choices", () => {
  it("walks round a wall to reach its enemy", () => {
    const rows = [".....", ".###.", ".....", ".....", "....."];
    const { fight: f, all } = fight([[hero("F"), 2, 0], ["goblin", 2, 2]], [1, 6], {}, rows);
    const goblin = f.next()!;
    for (let i = 0; i < 10 && computerAct(f, goblin) === "moved"; i++);
    expect(adjacent(goblin, all[0]!)).toBe(true);
  });

  it("shoots while nobody is alongside, and draws steel when someone is", () => {
    const { fight: f } = fight([[hero("F"), 0, 2], ["kobold-leader", 7, 2]], [1, 6, 2, 2]);
    const archer = f.next()!;
    expect(computerAct(f, archer)).toBe("acted");
    const shots = eventsOf(f.drain(), "attack");
    expect(shots).toHaveLength(2);
    expect(shots.every((s) => s.missile)).toBe(true);
    expect(archer.x).toBe(7);

    const close = fight([[hero("F"), 6, 2], ["kobold-leader", 7, 2]], [1, 6, 2]);
    const fencer = close.fight.next()!;
    computerAct(close.fight, fencer);
    expect(eventsOf(close.fight.drain(), "attack")[0]).toMatchObject({ missile: false });
  });

  it("casts the spell it likes best when it finds a target for it", () => {
    // Lowest priority considered 1; the three spells are looked at; Sleep comes first at priority 7.
    const { fight: f, all } = fight([[hero("F"), 2, 2], [hero("G"), 3, 2], ["mage-3", 8, 2]], [1, 1, 6, 1, 0, 0, 0, 4, 4, 4, 4]);
    const caster = f.next()!;
    expect(caster.name).toBe("LEVEL 3 MU");
    expect(computerAct(f, caster)).toBe("acted");
    expect(eventsOf(f.drain(), "cast")[0]!.spell.name).toBe("SLEEP");
    expect(all.slice(0, 2).every(isHelpless)).toBe(true);
  });

  it("will not throw a fireball at fewer than three, nor an area spell over its own side", () => {
    const { fight: f, all } = fight([[hero("F"), 2, 2], [hero("G"), 3, 2], ["mage-3", 8, 2], ["orc", 3, 3]], [1, 1, 6, 1]);
    const caster = all[2]!;
    f.next();
    expect(chooseTarget(f, caster, SPELLS["m-fireball"])).toBeUndefined();
    // Sleep would catch the orc standing with the fighters.
    expect(chooseTarget(f, caster, SPELLS["m-sleep"])).toBeUndefined();
    expect(chooseTarget(f, caster, SPELLS["m-magic-missile"])?.targets?.[0]?.name).toBe("G");
  });

  it("guards when it cannot get at anyone", () => {
    const rows = ["..#..", "..#..", "..#.."];
    const { fight: f } = fight([[hero("F"), 0, 1], ["goblin", 4, 1]], [1, 6], {}, rows);
    const goblin = f.next()!;
    computerTurn(f, goblin);
    expect(goblin.guarding).toBe(true);
  });

  it("plays a party member on QUICK the same way", () => {
    const armed = hero("F", ["fighter"], { gear: { weapon: "long-sword" } });
    const { fight: f, all } = fight([[armed, 2, 2], ["kobold", 3, 2]], [6, 1, 20, 6]);
    const fighter = f.next()!;
    fighter.control = "computer";
    computerTurn(f, fighter);
    expect(all[1]!.state).not.toBe("active");
  });
});
