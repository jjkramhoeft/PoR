import type { Rng } from "../core/rng";
import { type Character, type LastingEffect, hasClass } from "./character";
import { restore } from "./rest";
import { type SpellDef, type SpellId, casterLevel } from "./spells";

/**
 * Casting outside a fight: in camp and from the adventure menu. It takes
 * no time. A spell with an area reaches the whole party. [FAQ 8.1]
 */

/** How the magic at work on a character is named by DISPLAY. */
const EFFECT_NAMES: Readonly<Record<string, string>> = {
  bless: "BLESS",
  curse: "CURSE",
  "detect-magic": "DETECT MAGIC",
  "prot-evil": "PROTECTION FROM EVIL",
  "prot-good": "PROTECTION FROM GOOD",
  "prot-evil-10": "PROT. FROM EVIL 10' RADIUS",
  "prot-good-10": "PROT. FROM GOOD 10' RADIUS",
  "resist-cold": "RESIST COLD",
  "resist-fire": "RESIST FIRE",
  "find-traps": "FIND TRAPS",
  silence: "SILENCE 15' RADIUS",
  "spiritual-hammer": "SPIRITUAL HAMMER",
  blind: "BLINDNESS",
  diseased: "DISEASE",
  "bestow-curse": "BESTOW CURSE",
  enlarge: "ENLARGE",
  friends: "FRIENDS",
  "read-magic": "READ MAGIC",
  shield: "SHIELD",
  "detect-invisible": "DETECT INVISIBILITY",
  invisible: "INVISIBILITY",
  "mirror-image": "MIRROR IMAGE",
  enfeeble: "RAY OF ENFEEBLEMENT",
  strength: "STRENGTH",
  haste: "HASTE",
  slow: "SLOW",
  "prot-missiles": "PROT. FROM NORMAL MISSILES",
};

/** The names of the magic at work on a character, for DISPLAY. */
export function effectNames(ch: Character): string[] {
  return (ch.effects ?? []).map((e) => EFFECT_NAMES[e.kind] ?? e.kind.toUpperCase());
}

/** Put magic to work on a character. A kind already at work is replaced, never added to. [FAQ 8.1] */
export function addEffect(ch: Character, effect: LastingEffect): void {
  ch.effects = [...(ch.effects ?? []).filter((e) => e.kind !== effect.kind), effect];
}

export function removeEffect(ch: Character, kind: string): void {
  if (!ch.effects) return;
  ch.effects = ch.effects.filter((e) => e.kind !== kind);
  if (ch.effects.length === 0) delete ch.effects;
}

/** The strength Enlarge gives by caster level, as score times 1000 plus the percentage. [FAQ 8.3.1] */
const ENLARGE = [18000, 18000, 18001, 18051, 18076, 18091, 18100];

/**
 * The Strength spell: 1d8 points for a fighter, 1d4 for a plain
 * magic-user, 1d6 for anyone else. Above 18 a fighter gains ten points of
 * exceptional strength for each point; nobody else passes 18, and a
 * fighter stops at 18(00). [FAQ 8.3.2] Returned as score times 1000 plus
 * the percentage.
 */
function strengthened(target: Character, rng: Rng): number {
  const fighter = hasClass(target, "fighter");
  const mage = hasClass(target, "magic-user") && target.classes.length === 1;
  let points = rng.int(1, fighter ? 8 : mage ? 4 : 6);
  let str = target.abilities.str;
  let percent = str === 18 ? target.strPercent : 0;
  while (points > 0 && str < 18) {
    str++;
    points--;
  }
  if (fighter) percent = Math.min(100, percent + points * 10);
  return str * 1000 + percent;
}

/** True if a spell cast in camp has to be told whom it is for. */
export function needsTarget(spell: SpellDef): boolean {
  return spell.aim.kind === "one";
}

/**
 * Cast a spell from memory outside a fight. The spell leaves memory and
 * does its work on the target, or on the whole party if it has an area.
 * Returns false if the caster does not have it in memory or it cannot be
 * cast here.
 */
export function castInCamp(caster: Character, spell: SpellDef, target: Character, party: readonly Character[], rng: Rng): boolean {
  const at = (caster.memorised ?? []).indexOf(spell.id as SpellId);
  if (at < 0 || !spell.camp) return false;
  caster.memorised!.splice(at, 1);
  const level = Math.max(1, casterLevel(caster, spell.cls));
  const minutes = spell.duration(level);
  const everyone = spell.aim.kind === "area" || spell.aim.kind === "all";
  const targets = everyone ? party.filter((ch) => ch.status === "okay") : [spell.aim.kind === "self" ? caster : target];
  const put = (kind: string, n?: number) => {
    for (const ch of targets) addEffect(ch, { kind, minutes, level, n });
  };

  switch (spell.effect) {
    case "cure-light":
      restore(target, rng.int(1, 8));
      break;
    case "cure-blindness":
      removeEffect(target, "blind");
      break;
    case "cure-disease":
      removeEffect(target, "diseased");
      break;
    case "remove-curse":
      removeEffect(target, "bestow-curse");
      break;
    case "reduce":
      removeEffect(target, "enlarge");
      break;
    case "dispel":
      // Outside a fight it works on the chosen character only. [FAQ 8.2.3]
      for (const e of [...(target.effects ?? [])]) {
        const chance = level >= e.level ? 50 + 5 * (level - e.level) : 50 - 2 * (e.level - level);
        if (rng.int(1, 100) <= chance) removeEffect(target, e.kind);
      }
      break;
    case "enlarge":
      put("enlarge", ENLARGE[Math.min(level, ENLARGE.length - 1)]);
      break;
    case "friends":
      // Charisma goes up by 2d4. [FAQ 8.3.1]
      put("friends", rng.roll(2, 4));
      break;
    case "strength":
      put("strength", strengthened(target, rng));
      break;
    case "haste":
      put("haste");
      // Haste ages whoever it speeds up by a year. [FAQ 8.3.3]
      for (const ch of targets) ch.age++;
      break;
    case "slow-poison":
    case "animate-dead":
      // Poison and the animated dead come with the monsters that cause them.
      break;
    default:
      put(spell.effect);
  }
  return true;
}
