import { type Character, armourClass, effectiveStrength, levelIn, thac0 } from "./character";
import { ARMOURS, MISSILES, WEAPONS } from "./items";

/**
 * Money, what things weigh and what a character can carry. [FAQ 9.1],
 * [FAQ 7.5.1], [FAQ 7.10]
 */

/** The kinds of money, in the order the game lists them. */
export const COIN_KINDS = ["copper", "silver", "electrum", "gold", "platinum", "gems", "jewelry"] as const;
export type CoinKind = (typeof COIN_KINDS)[number];
export type Coins = Record<CoinKind, number>;

export const COIN_NAMES: Readonly<Record<CoinKind, string>> = {
  copper: "COPPER",
  silver: "SILVER",
  electrum: "ELECTRUM",
  gold: "GOLD",
  platinum: "PLATINUM",
  gems: "GEMS",
  jewelry: "JEWELRY",
};

/** What a coin is worth in gold: 200 copper, 20 silver or 2 electrum to a gold piece, 5 gold to a platinum. [FAQ 9.1] */
const IN_GOLD: Readonly<Record<CoinKind, number>> = {
  copper: 1 / 200,
  silver: 1 / 20,
  electrum: 1 / 2,
  gold: 1,
  platinum: 5,
  gems: 0,
  jewelry: 0,
};

/** Experience for money found: a point for a gold piece, 250 for a gem, 2200 for a piece of jewelry. [FAQ 9.1] */
const EXPERIENCE: Readonly<Record<CoinKind, number>> = {
  copper: 0.005,
  silver: 0.05,
  electrum: 0.5,
  gold: 1,
  platinum: 5,
  gems: 250,
  jewelry: 2200,
};

export function noCoins(): Coins {
  return { copper: 0, silver: 0, electrum: 0, gold: 0, platinum: 0, gems: 0, jewelry: 0 };
}

/** A full set of coins from one that names only some kinds. */
export function coins(some: Partial<Coins> = {}): Coins {
  return { ...noCoins(), ...some };
}

export function addCoins(to: Coins, more: Partial<Coins>): Coins {
  for (const kind of COIN_KINDS) to[kind] += more[kind] ?? 0;
  return to;
}

export function coinCount(c: Partial<Coins>): number {
  return COIN_KINDS.reduce((sum, kind) => sum + (c[kind] ?? 0), 0);
}

/** Experience a heap of money is worth, before it is shared out. */
export function coinExperience(c: Partial<Coins>): number {
  return COIN_KINDS.reduce((sum, kind) => sum + (c[kind] ?? 0) * EXPERIENCE[kind], 0);
}

/** What a character carries of each kind of money. Gold is kept on the character itself, the rest in its purse. */
export function purseOf(ch: Character): Coins {
  return { ...noCoins(), ...(ch.purse ?? {}), gold: ch.gold };
}

/** Give money to a character, or take it with a negative number; never below nothing. */
export function giveCoins(ch: Character, kind: CoinKind, amount: number): void {
  if (kind === "gold") {
    ch.gold = Math.max(0, ch.gold + amount);
    return;
  }
  const purse = { ...(ch.purse ?? {}) };
  purse[kind] = Math.max(0, (purse[kind] ?? 0) + amount);
  ch.purse = purse;
}

/** A character's coins in gold pieces, rounded down. Gems and jewelry are worth what a shop says. */
export function wealthInGold(ch: Character): number {
  const purse = purseOf(ch);
  return Math.floor(COIN_KINDS.reduce((sum, kind) => sum + purse[kind] * IN_GOLD[kind], 0));
}

/**
 * Pay a price in gold pieces from a character's coins, platinum and gold
 * first, then the small change, with the remainder given back in gold.
 * Returns false, and takes nothing, if the character cannot pay.
 */
export function pay(ch: Character, gold: number): boolean {
  if (wealthInGold(ch) < gold) return false;
  const purse = purseOf(ch);
  // Count everything in copper so nothing is lost to rounding.
  let owed = gold * 200;
  for (const kind of ["platinum", "gold", "electrum", "silver", "copper"] as const) {
    const each = IN_GOLD[kind] * 200;
    const used = Math.min(purse[kind], Math.ceil(owed / each));
    purse[kind] -= used;
    owed -= used * each;
    if (owed <= 0) break;
  }
  // Change for an overpayment comes back as gold, then silver, then copper.
  let change = -owed;
  purse.gold += Math.floor(change / 200);
  change %= 200;
  purse.silver += Math.floor(change / 10);
  purse.copper += change % 10;
  ch.gold = purse.gold;
  const rest: Partial<Coins> = {};
  for (const kind of COIN_KINDS) if (kind !== "gold" && purse[kind] > 0) rest[kind] = purse[kind];
  if (Object.keys(rest).length > 0) ch.purse = rest;
  else delete ch.purse;
  return true;
}

// ------------------------------------------------------------------ items

export type ItemKind = "weapon" | "missile" | "ammo" | "armour" | "shield" | "misc";

/** A thing that can be carried, bought and sold. Weights are in coins, values in gold. [FAQ 9.2] */
export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  weight: number;
  value: number;
}

function item(id: string, name: string, kind: ItemKind, weight: number, value: number): ItemDef {
  return { id, name, kind, weight, value };
}

const catalogue = {
  "battle-axe": item("battle-axe", WEAPONS["battle-axe"].name, "weapon", 75, 5),
  club: item("club", WEAPONS.club.name, "weapon", 30, 1),
  dagger: item("dagger", WEAPONS.dagger.name, "weapon", 10, 2),
  hammer: item("hammer", WEAPONS.hammer.name, "weapon", 50, 1),
  mace: item("mace", WEAPONS.mace.name, "weapon", 100, 8),
  "quarter-staff": item("quarter-staff", WEAPONS["quarter-staff"].name, "weapon", 50, 1),
  "broad-sword": item("broad-sword", WEAPONS["broad-sword"].name, "weapon", 75, 10),
  "long-sword": item("long-sword", WEAPONS["long-sword"].name, "weapon", 60, 15),
  "short-sword": item("short-sword", WEAPONS["short-sword"].name, "weapon", 35, 8),
  "two-handed-sword": item("two-handed-sword", WEAPONS["two-handed-sword"].name, "weapon", 250, 30),
  "composite-long-bow": item("composite-long-bow", MISSILES["composite-long-bow"].name, "missile", 80, 100),
  "composite-short-bow": item("composite-short-bow", MISSILES["composite-short-bow"].name, "missile", 50, 75),
  "long-bow": item("long-bow", MISSILES["long-bow"].name, "missile", 100, 60),
  "short-bow": item("short-bow", MISSILES["short-bow"].name, "missile", 50, 15),
  "light-crossbow": item("light-crossbow", MISSILES["light-crossbow"].name, "missile", 50, 12),
  sling: item("sling", MISSILES.sling.name, "missile", 2, 1),
  dart: item("dart", MISSILES.dart.name, "missile", 1, 1),
  javelin: item("javelin", MISSILES.javelin.name, "missile", 10, 1),
  arrow: item("arrow", "ARROW", "ammo", 1, 1),
  quarrel: item("quarrel", "QUARREL", "ammo", 1, 1),
  leather: item("leather", ARMOURS.leather.name, "armour", 150, 5),
  padded: item("padded", ARMOURS.padded.name, "armour", 100, 4),
  "studded-leather": item("studded-leather", "STUDDED LEATHER ARMOR", "armour", 200, 15),
  "ring-mail": item("ring-mail", ARMOURS["ring-mail"].name, "armour", 250, 30),
  "scale-mail": item("scale-mail", ARMOURS["scale-mail"].name, "armour", 400, 45),
  "chain-mail": item("chain-mail", ARMOURS["chain-mail"].name, "armour", 300, 75),
  "splint-mail": item("splint-mail", ARMOURS["splint-mail"].name, "armour", 400, 80),
  "banded-mail": item("banded-mail", ARMOURS["banded-mail"].name, "armour", 350, 90),
  "plate-mail": item("plate-mail", ARMOURS["plate-mail"].name, "armour", 450, 400),
  shield: item("shield", "SHIELD", "shield", 100, 15),
  "holy-water": item("holy-water", "HOLY WATER VIAL", "misc", 10, 25),
  "flask-of-oil": item("flask-of-oil", "FLASK OF OIL", "misc", 30, 1),
  "silver-mirror": item("silver-mirror", "SILVER MIRROR", "misc", 10, 20),
} as const satisfies Record<string, ItemDef>;
export type ItemId = keyof typeof catalogue;
export const ITEMS: Readonly<Record<ItemId, ItemDef>> = catalogue;

/** One line of a character's pack: a thing, and how many for things that stack, such as arrows. */
export interface OwnedItem {
  id: ItemId;
  count?: number;
}

/** A character carries at most 16 different things. [FAQ 7.10] */
export const ITEM_SLOTS = 16;

/** Put a thing in a character's pack. Arrows and the like go on the pile. Returns false if the pack is full. */
export function giveItem(ch: Character, id: ItemId, count = 1): boolean {
  const pack = ch.items ?? [];
  const stacks = ITEMS[id].kind === "ammo";
  const pile = stacks ? pack.find((i) => i.id === id) : undefined;
  if (pile) {
    pile.count = (pile.count ?? 1) + count;
    return true;
  }
  if (pack.length >= ITEM_SLOTS) return false;
  pack.push(stacks || count > 1 ? { id, count } : { id });
  ch.items = pack;
  return true;
}

/** Take the thing at a place in the pack out of it. */
export function removeItem(ch: Character, index: number): OwnedItem | undefined {
  const [gone] = (ch.items ?? []).splice(index, 1);
  if (ch.items && ch.items.length === 0) delete ch.items;
  return gone;
}

/** What a pack line weighs, in coins. */
export function itemWeight(owned: OwnedItem): number {
  return ITEMS[owned.id].weight * (owned.count ?? 1);
}

/** The pack line as the game lists it. */
export function itemLabel(owned: OwnedItem): string {
  const def = ITEMS[owned.id];
  return (owned.count ?? 1) > 1 ? `${owned.count} ${def.name}S` : def.name;
}

/** What a character may carry before it slows down, by strength. [FAQ 7.5.1] */
function allowance(str: number, percent: number): number {
  if (str <= 3) return 162;
  if (str <= 5) return 262;
  if (str <= 7) return 362;
  if (str <= 11) return 512;
  if (str <= 13) return 612;
  if (str <= 15) return 712;
  if (str === 16) return 862;
  if (str === 17) return 1012;
  if (percent <= 0) return 1262;
  if (percent <= 50) return 1512;
  if (percent <= 75) return 1762;
  if (percent <= 90) return 2012;
  if (percent <= 99) return 2512;
  return 3512;
}

/** Coins of weight a character is carrying: its money, its pack and what it has readied. */
export function weightCarried(ch: Character): number {
  let weight = coinCount(purseOf(ch));
  for (const owned of ch.items ?? []) weight += itemWeight(owned);
  const gear = ch.gear;
  if (gear?.weapon) weight += ITEMS[gear.weapon].weight;
  if (gear?.armour) weight += ITEMS[gear.armour].weight;
  if (gear?.shield) weight += ITEMS.shield.weight;
  if (gear?.missile) weight += ITEMS[gear.missile].weight + (gear.ammo ?? 0);
  return weight;
}

/**
 * The most a character can carry at all: what its strength allows and
 * 988 coins more. [FAQ 7.5.1] (The code walk-through's "weight allowance +
 * 1500" counts the allowance from 512 down: 988 = 1500 - 512.)
 */
export function carryingCapacity(ch: Character): number {
  const { str, percent } = effectiveStrength(ch);
  return allowance(str, percent) + 988;
}

/** `WEIGHT LEFT YOU CAN CARRY`, as the treasure screen shows it. [C64] */
export function weightLeft(ch: Character): number {
  return Math.max(0, carryingCapacity(ch) - weightCarried(ch));
}

/**
 * Movement by load: 12 while within what strength allows, then 9, 6 and 3
 * as the extra weight passes 0, 256 and 512 coins. [FAQ 7.10]
 */
export function loadMovement(ch: Character): number {
  const { str, percent } = effectiveStrength(ch);
  const extra = weightCarried(ch) - allowance(str, percent);
  if (extra <= 0) return 12;
  if (extra <= 256) return 9;
  if (extra <= 512) return 6;
  return 3;
}

// --------------------------------------------------------- party strength

/**
 * Party Strength, by which encounters scale their numbers: for each
 * character 0.4 for a cleric level, 0.8 for a magic-user level, half a
 * point for each point of armour class below 0 and of THAC0 below 21, and
 * a tenth of its hit points, rounded down. [FAQ 7.14]
 */
export function partyStrength(party: readonly Character[]): number {
  let total = 0;
  for (const ch of party) {
    const ac = armourClass(ch);
    const hit = thac0(ch);
    total +=
      0.4 * levelIn(ch, "cleric") +
      0.8 * levelIn(ch, "magic-user") +
      0.5 * Math.max(0, -ac) +
      0.5 * Math.max(0, 21 - hit) +
      0.1 * Math.max(0, ch.hp);
  }
  return Math.floor(total);
}
