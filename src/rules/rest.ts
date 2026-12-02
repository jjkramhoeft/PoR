import type { Rng } from "../core/rng";
import type { Character } from "./character";
import { SPELLS, type SpellClass, type SpellId, spellSlots } from "./spells";

/**
 * Resting in camp: time passes in ticks of five minutes, spells chosen to
 * be memorised come into memory one by one, and everyone gains a hit point
 * for every 24 hours. [FAQ 7.3], [FAQ 8.1], [FAQ] code walk-through ("Camp
 * rest")
 */

/** Rest runs in ticks of five minutes. [FAQ 7.3] */
export const REST_TICK = 5;
/** The most that can be asked for: 99 hours. [FAQ] code walk-through */
export const REST_MAX = 99 * 60;
const DAY = 24 * 60;

/**
 * Hours of preparation before spells start to come: four for spells of
 * levels 1 and 2, six for level 3. [FAQ 8.1]
 */
function baseMinutes(spells: readonly SpellId[]): number {
  if (spells.length === 0) return 0;
  const highest = Math.max(...spells.map((id) => SPELLS[id].level));
  return (highest >= 3 ? 6 : 4) * 60;
}

/** Each spell takes a quarter of an hour for every level it has. [FAQ 8.1] */
function spellMinutes(id: SpellId): number {
  return 15 * SPELLS[id].level;
}

/**
 * How long a character needs to memorise the spells it has chosen: the
 * preparation and the spells themselves, less what it has already studied.
 * Two first-level spells take 4 hours 30 minutes. [C64]
 */
export function studyTime(ch: Character): number {
  const chosen = ch.learning ?? [];
  if (chosen.length === 0) return 0;
  const all = baseMinutes(chosen) + chosen.reduce((sum, id) => sum + spellMinutes(id), 0);
  return Math.max(0, all - (ch.studied ?? 0));
}

/** The rest the party needs for everything chosen to be memorised; what the rest menu starts at. */
export function restNeeded(party: readonly Character[]): number {
  return Math.max(0, ...party.map(studyTime));
}

/** Spells of each level (1 to 3) a character can still choose for a class: what it can hold, less what is in memory and already chosen. */
export function freeSlots(ch: Character, cls: SpellClass, chosen: readonly SpellId[] = ch.learning ?? []): number[] {
  const slots = spellSlots(ch, cls);
  const held = [...(ch.memorised ?? []), ...chosen];
  for (const id of held) {
    const s = SPELLS[id];
    if (s && s.cls === cls) slots[s.level - 1] = slots[s.level - 1]! - 1;
  }
  return slots.map((n) => Math.max(0, n));
}

/**
 * Let a character study for some minutes. Spells come into memory in the
 * order they were chosen, once the preparation time is behind it; a rest
 * that is cut short keeps those already finished. [Manual] Returns the
 * spells that came into memory.
 */
export function study(ch: Character, minutes: number): SpellId[] {
  const chosen = ch.learning ?? [];
  if (chosen.length === 0) return [];
  ch.studied = (ch.studied ?? 0) + minutes;
  const done: SpellId[] = [];
  let needed = baseMinutes(chosen);
  // The preparation is counted for the list as it was chosen, so it does not shrink as spells are finished.
  while (chosen.length > 0) {
    needed += spellMinutes(chosen[0]!);
    if (ch.studied < needed) break;
    const id = chosen.shift()!;
    ch.memorised = [...(ch.memorised ?? []), id];
    done.push(id);
    // What the finished spell took is behind us; keep the rest of the count against the same preparation.
    ch.studied -= spellMinutes(id);
    needed -= spellMinutes(id);
  }
  if (chosen.length === 0) {
    delete ch.learning;
    delete ch.studied;
  }
  return done;
}

/**
 * Magic on a character runs down with the clock. Called for every stretch
 * of game time that passes outside a fight.
 */
export function passTime(party: readonly Character[], minutes: number): void {
  for (const ch of party) {
    if (!ch.effects) continue;
    for (const e of ch.effects) if (e.minutes < 9000) e.minutes -= minutes;
    ch.effects = ch.effects.filter((e) => e.minutes > 0);
    if (ch.effects.length === 0) delete ch.effects;
  }
}

/** Give hit points back to a character; one who was unconscious comes round. */
export function restore(ch: Character, amount: number): number {
  if (ch.status === "dead" || ch.status === "gone") return 0;
  const gained = Math.max(0, Math.min(amount, ch.hpMax - ch.hp));
  ch.hp += gained;
  if (ch.hp > 0 && (ch.status === "unconscious" || ch.status === "dying")) ch.status = "okay";
  return gained;
}

/** Where and how safely the party rests, as an area sets it. [FAQ 12.4.2] */
export interface RestRules {
  /** Minutes the party may rest before anything can disturb it. */
  quietMinutes: number;
  /** Chance in a hundred that the rest is interrupted, each time it is checked after that. */
  interruptChance: number;
  /** Minutes between checks: 480 in the wilderness, 120 in the Slums. Every tick if left out. [FAQ 6] */
  every?: number;
}

/** A rest nothing disturbs. */
export const SAFE_REST: RestRules = { quietMinutes: 0, interruptChance: 0 };

export interface RestProgress {
  /** Minutes still to rest. */
  left: number;
  /** Minutes rested so far in this camp. */
  rested: number;
}

export interface TickResult {
  /** What came into memory at this tick, by character. */
  memorised: { who: Character; spell: SpellId }[];
  /** True if everyone gained a hit point at this tick. */
  healed: boolean;
  interrupted: boolean;
}

/**
 * One tick of rest: five minutes pass, spells are studied, and after every
 * 24 hours in camp the whole party gains a hit point. Once the quiet time
 * is used up each tick may bring an interruption. [FAQ] code walk-through
 */
export function restTick(party: readonly Character[], progress: RestProgress, rules: RestRules, rng: Rng): TickResult {
  const result: TickResult = { memorised: [], healed: false, interrupted: false };
  progress.left = Math.max(0, progress.left - REST_TICK);
  progress.rested += REST_TICK;
  passTime(party, REST_TICK);
  for (const ch of party) {
    if (ch.status !== "okay") continue;
    for (const spell of study(ch, REST_TICK)) result.memorised.push({ who: ch, spell });
  }
  if (progress.rested % DAY === 0) {
    for (const ch of party) restore(ch, 1);
    result.healed = true;
  }
  const due = !rules.every || progress.rested % rules.every === 0;
  if (rules.interruptChance > 0 && progress.rested > rules.quietMinutes && due) {
    result.interrupted = rng.int(1, 100) <= rules.interruptChance;
  }
  return result;
}

/** `REST TIME =  0 DAYS  4 HRS 30 MINS`, as the C64 writes it. [C64] */
export function restTimeText(minutes: number): string {
  const pad = (n: number) => String(n).padStart(2, " ");
  return `REST TIME = ${pad(Math.floor(minutes / DAY))} DAYS ${pad(Math.floor((minutes % DAY) / 60))} HRS ${pad(minutes % 60)} MINS`;
}
