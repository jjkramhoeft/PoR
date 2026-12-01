import { describe, expect, it } from "vitest";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import { ABILITY_IDS, type Abilities, constitutionHitPoints, dexterityArmour, strengthBonus, strengthText } from "./abilities";
import { type Character, armourClass, damageText, isCaster, levelText, thac0 } from "./character";
import { type ClassId, alignmentOptions, classLabel } from "./classes";
import {
  classOptions,
  createCharacter,
  rollAbilities,
  rollAbility,
  rollFirstHitDie,
  rollGold,
  rollHitPoints,
  rollStrengthPercent,
} from "./creation";
import { type Gender, RACES, type RaceId, abilityRange, adjustAbilities } from "./races";

/** A character with the given scores; the rest is filler. */
function hero(classes: ClassId[], scores: Partial<Abilities>, strPercent = 0): Character {
  return {
    ...demoParty()[0]!,
    classes,
    levels: classes.map(() => 1),
    abilities: { str: 10, int: 10, wis: 10, dex: 10, con: 10, cha: 10, ...scores },
    strPercent,
  };
}

describe("ability scores", () => {
  it("gives the strength bonuses read off the C64 sheets", () => {
    expect(strengthBonus(15)).toEqual({ hit: 0, damage: 0 });
    expect(strengthBonus(16)).toEqual({ hit: 0, damage: 1 });
    expect(strengthBonus(17)).toEqual({ hit: 1, damage: 1 });
    expect(strengthBonus(18)).toEqual({ hit: 1, damage: 2 });
    expect(strengthBonus(18, 50)).toEqual({ hit: 1, damage: 3 });
    expect(strengthBonus(18, 100)).toEqual({ hit: 3, damage: 6 });
  });

  it("prints exceptional strength in brackets", () => {
    expect(strengthText(17)).toBe("17");
    expect(strengthText(18)).toBe("18");
    expect(strengthText(18, 42)).toBe("18(42)");
    expect(strengthText(18, 7)).toBe("18(7)");
    expect(strengthText(18, 100)).toBe("18(00)");
  });

  it("improves armour class from dexterity 14 up, as the C64 does", () => {
    expect([11, 13, 14, 15, 16, 17, 18, 19].map(dexterityArmour)).toEqual([0, 0, -1, -1, -2, -3, -4, -4]);
    expect([3, 4, 5, 6, 7].map(dexterityArmour)).toEqual([4, 3, 2, 1, 0]);
  });

  it("gives only fighters more than two hit points for constitution", () => {
    expect([14, 15, 16, 17, 18].map((con) => constitutionHitPoints(con, false))).toEqual([0, 1, 2, 2, 2]);
    expect([16, 17, 18, 19].map((con) => constitutionHitPoints(con, true))).toEqual([2, 3, 4, 5]);
  });
});

describe("what the sheet shows", () => {
  // Each case is a character seen in the C64 game.
  it("matches the C64 sheets for THAC0, armour class and damage", () => {
    const brand = hero(["fighter"], { str: 17, dex: 11 });
    expect([thac0(brand), armourClass(brand), damageText(brand)]).toEqual([19, 10, "1D2+1"]);
    const fenn = hero(["thief"], { str: 15, dex: 17 });
    expect([thac0(fenn), armourClass(fenn), damageText(fenn)]).toEqual([21, 7, "1D2"]);
    const mage = hero(["magic-user"], { str: 18, dex: 15 });
    expect([thac0(mage), armourClass(mage), damageText(mage)]).toEqual([20, 9, "1D2+2"]);
    const cleric = hero(["cleric"], { str: 16, dex: 18 });
    expect([thac0(cleric), armourClass(cleric), damageText(cleric)]).toEqual([20, 6, "1D2+1"]);
  });

  it("uses the best class of a multi-class character", () => {
    const both = hero(["magic-user", "thief"], { str: 14 });
    expect(thac0(both)).toBe(21);
    expect(thac0(hero(["fighter", "magic-user", "thief"], { str: 15 }))).toBe(20);
    expect(levelText(both)).toBe("1/1");
    expect(isCaster(both)).toBe(true);
    expect(isCaster(hero(["fighter", "thief"], {}))).toBe(false);
  });
});

describe("classes and alignments", () => {
  it("offers each race the class combinations of the C64 game", () => {
    const labels = (race: RaceId) => RACES[race].classes.map((c) => classLabel(c));
    expect(labels("human")).toEqual(["CLERIC", "FIGHTER", "MAGIC-USER", "THIEF"]);
    expect(labels("dwarf")).toEqual(["FIGHTER", "THIEF", "FIGHTER/THIEF"]);
    expect(labels("gnome")).toEqual(labels("dwarf"));
    expect(labels("halfling")).toEqual(labels("dwarf"));
    expect(labels("elf")).toEqual([
      "FIGHTER", "MAGIC-USER", "THIEF", "FIGHTER/MAGIC-USER", "FIGHTER/THIEF", "FIGHTER/MAGIC-USER/THIEF", "MAGIC-USER/THIEF",
    ]);
    expect(labels("half-elf")).toHaveLength(11);
    expect(labels("half-elf")).toContain("CLERIC/FIGHTER/MAGIC-USER");
  });

  it("bars thieves from two good alignments and clerics from true neutral", () => {
    expect(alignmentOptions(["fighter"])).toHaveLength(9);
    expect(alignmentOptions(["thief"])).toEqual([
      "lawful neutral", "lawful evil", "neutral good", "true neutral", "neutral evil", "chaotic neutral", "chaotic evil",
    ]);
    expect(alignmentOptions(["cleric"])).not.toContain("true neutral");
    expect(alignmentOptions(["cleric"])).toHaveLength(8);
    expect(alignmentOptions(["fighter", "magic-user", "thief"])).toHaveLength(7);
  });

  it("hides a class the scores do not qualify for", () => {
    const scores: Abilities = { str: 12, int: 12, wis: 8, dex: 12, con: 12, cha: 12 };
    expect(classOptions("human", scores).map((c) => classLabel(c))).toEqual(["FIGHTER", "MAGIC-USER", "THIEF"]);
    expect(classOptions("dwarf", { ...scores, dex: 8 }).map((c) => classLabel(c))).toEqual(["FIGHTER"]);
  });

  it("asks for 9 in the prime score and nothing else", () => {
    const scores: Abilities = { str: 9, int: 9, wis: 9, dex: 9, con: 3, cha: 3 };
    expect(classOptions("human", scores)).toHaveLength(4);
    expect(classOptions("human", { ...scores, dex: 3 }).map((c) => classLabel(c))).toEqual(["CLERIC", "FIGHTER", "MAGIC-USER"]);
  });
});

describe("rolling abilities", () => {
  function sample(race: RaceId, gender: Gender, n = 1500): Abilities[] {
    const rng = new Rng(11);
    return Array.from({ length: n }, () => rollAbilities(race, gender, rng));
  }
  const mean = (rolls: Abilities[], id: keyof Abilities) => rolls.reduce((sum, r) => sum + r[id], 0) / rolls.length;
  const max = (rolls: Abilities[], id: keyof Abilities) => Math.max(...rolls.map((r) => r[id]));

  it("rolls the best of six 3d6", () => {
    const rng = new Rng(5);
    const rolls = Array.from({ length: 4000 }, () => rollAbility(rng));
    const average = rolls.reduce((a, b) => a + b, 0) / rolls.length;
    expect(average).toBeGreaterThan(14.0);
    expect(average).toBeLessThan(14.5);
    expect(Math.max(...rolls)).toBe(18);
  });

  it("adds a point of strength and constitution for a mature character", () => {
    const humans = sample("human", "male");
    expect(mean(humans, "str") - mean(humans, "int")).toBeGreaterThan(0.6);
    expect(mean(humans, "con") - mean(humans, "wis")).toBeGreaterThan(0.6);
    for (const id of ABILITY_IDS) expect(max(humans, id)).toBe(18);
  });

  it("applies the racial adjustments and limits seen on the C64", () => {
    const dwarves = sample("dwarf", "male");
    expect(max(dwarves, "con")).toBe(19);
    expect(max(dwarves, "cha")).toBe(16);
    expect(max(dwarves, "dex")).toBe(17);
    expect(Math.min(...dwarves.map((r) => r.con))).toBeGreaterThanOrEqual(12);
    const elves = sample("elf", "female");
    expect(max(elves, "dex")).toBe(19);
    expect(max(elves, "str")).toBe(16);
    expect(max(elves, "con")).toBe(18);
    expect(max(sample("gnome", "female"), "str")).toBe(15);
    expect(max(sample("halfling", "female"), "str")).toBe(14);
    expect(max(sample("halfling", "male"), "str")).toBe(17);
  });

  it("holds adjusted scores inside the race's range", () => {
    const low: Abilities = { str: 3, int: 3, wis: 3, dex: 3, con: 3, cha: 3 };
    expect(adjustAbilities(low, "dwarf", "male")).toEqual({ str: 8, int: 3, wis: 3, dex: 3, con: 12, cha: 3 });
    expect(abilityRange("human", "female", "str")).toEqual([3, 18]);
    expect(abilityRange("half-elf", "female", "str")).toEqual([3, 17]);
  });
});

describe("a new character", () => {
  it("rolls first hit dice near the top of the die", () => {
    const rng = new Rng(3);
    const seen = (sides: number) => [...new Set(Array.from({ length: 300 }, () => rollFirstHitDie(sides, rng)))].sort((a, b) => a - b);
    expect(seen(10)).toEqual([9, 10]);
    expect(seen(8)).toEqual([7, 8]);
    expect(seen(6)).toEqual([5, 6]);
    expect(seen(4)).toEqual([4]);
  });

  it("adds the constitution bonus and averages a multi-class character's dice", () => {
    const rng = new Rng(9);
    for (let i = 0; i < 100; i++) {
      expect([13, 14]).toContain(rollHitPoints(["fighter"], 18, rng));
      expect(rollHitPoints(["magic-user"], 11, rng)).toBe(4);
      // Fighter 9-10 and thief 5-6, halved, plus 1.
      expect([8, 9]).toContain(rollHitPoints(["fighter", "thief"], 15, rng));
    }
  });

  it("gives a multi-class character its best constitution bonus in full, as on the C64", () => {
    const rng = new Rng(11);
    for (let i = 0; i < 100; i++) {
      // Dice average 7 (8 when both come up top); the fighter's +4 is not averaged with the thief's +2.
      expect([11, 12]).toContain(rollHitPoints(["fighter", "thief"], 18, rng));
      expect([9, 10]).toContain(rollHitPoints(["fighter", "magic-user"], 17, rng));
      // No fighter: the bonus stops at +2.
      expect([6, 7]).toContain(rollHitPoints(["magic-user", "thief"], 18, rng));
      expect([5, 6]).toContain(rollHitPoints(["cleric", "magic-user"], 14, rng));
    }
  });

  it("starts with gold in tens, by the richest class", () => {
    const rng = new Rng(4);
    for (let i = 0; i < 200; i++) {
      const fighter = rollGold(["magic-user", "fighter"], rng);
      expect(fighter % 10).toBe(0);
      expect(fighter).toBeGreaterThanOrEqual(50);
      expect(fighter).toBeLessThanOrEqual(200);
      const mage = rollGold(["magic-user"], rng);
      expect(mage).toBeGreaterThanOrEqual(20);
      expect(mage).toBeLessThanOrEqual(80);
    }
  });

  it("gives exceptional strength only to fighters with 18, inside the race's limit", () => {
    const rng = new Rng(8);
    for (let i = 0; i < 200; i++) {
      expect(rollStrengthPercent("human", "male", ["magic-user"], 18, rng)).toBe(0);
      expect(rollStrengthPercent("human", "male", ["fighter"], 17, rng)).toBe(0);
      expect(rollStrengthPercent("halfling", "male", ["fighter"], 18, rng)).toBe(0);
      const woman = rollStrengthPercent("human", "female", ["fighter"], 18, rng);
      expect(woman).toBeGreaterThanOrEqual(1);
      expect(woman).toBeLessThanOrEqual(50);
    }
  });

  it("is level 1, unhurt and of its race's starting age", () => {
    const rng = new Rng(21);
    const ch = createCharacter(
      {
        race: "elf",
        gender: "female",
        abilities: { str: 15, int: 11, wis: 15, dex: 15, con: 15, cha: 16 },
        classes: ["fighter", "magic-user", "thief"],
        alignment: "lawful neutral",
        name: "SILWEN",
      },
      rng,
    );
    expect(ch).toMatchObject({ name: "SILWEN", age: 176, levels: [1, 1, 1], exp: 0, status: "okay", strPercent: 0 });
    expect(ch.hp).toBe(ch.hpMax);
    expect(ch.hp).toBeGreaterThanOrEqual(6);
    expect([armourClass(ch), thac0(ch), damageText(ch)]).toEqual([9, 20, "1D2"]);
    expect(ch.icon.size).toBe("large");
    expect(createCharacter({ ...ch, race: "dwarf", classes: ["fighter"] }, rng).icon.size).toBe("small");
  });
});
