import { type Character, armourClass, effectiveStrength, levelIn, thac0 } from "./character";
import { ARMOURS, type ArmourId, type Gear, MISSILES, type MissileId, WEAPONS, type WeaponId } from "./items";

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

/** POOL: everyone's money goes on a heap. [Manual] */
export function poolMoney(heap: Coins, party: readonly Character[]): void {
  for (const ch of party) {
    const purse = purseOf(ch);
    for (const kind of COIN_KINDS) {
      heap[kind] += purse[kind];
      giveCoins(ch, kind, -purse[kind]);
    }
  }
}

/**
 * SHARE: a heap is dealt out evenly, kind by kind, among those in the
 * party who are alive; what does not divide goes to the first in line,
 * so nothing is left. [Manual]; the odd coins are a [Decision].
 */
export function shareMoney(heap: Coins, party: readonly Character[]): void {
  const takers = party.filter((ch) => ch.status !== "dead" && ch.status !== "gone");
  if (takers.length === 0) return;
  for (const kind of COIN_KINDS) {
    const each = Math.floor(heap[kind] / takers.length);
    let odd = heap[kind] - each * takers.length;
    for (const ch of takers) {
      const amount = each + (odd > 0 ? 1 : 0);
      if (odd > 0) odd--;
      if (amount > 0) giveCoins(ch, kind, amount);
    }
    heap[kind] = 0;
  }
}

/** A heap's coins in gold pieces, rounded down; gems and jewelry are not counted. */
export function heapInGold(heap: Coins): number {
  return Math.floor(COIN_KINDS.reduce((sum, kind) => sum + heap[kind] * IN_GOLD[kind], 0));
}

/** Take a price in gold out of a heap, dearest coins first, with change in gold, silver and copper. Returns false if it does not cover it. */
export function payFromHeap(heap: Coins, gold: number): boolean {
  if (heapInGold(heap) < gold) return false;
  let owed = gold * 200;
  for (const kind of ["platinum", "gold", "electrum", "silver", "copper"] as const) {
    const each = IN_GOLD[kind] * 200;
    const used = Math.min(heap[kind], Math.ceil(owed / each));
    heap[kind] -= used;
    owed -= used * each;
    if (owed <= 0) break;
  }
  let change = -owed;
  heap.gold += Math.floor(change / 200);
  change %= 200;
  heap.silver += Math.floor(change / 10);
  heap.copper += change % 10;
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
  /** How many a shop sells for its price: ten arrows, four darts. [C64] `shop-buy.png` */
  bundle?: number;
}

const extras = {
  arrow: { id: "arrow", name: "ARROW", kind: "ammo", weight: 1, value: 1, bundle: 10 },
  quarrel: { id: "quarrel", name: "QUARREL", kind: "ammo", weight: 1, value: 1, bundle: 20 },
  shield: { id: "shield", name: "SHIELD", kind: "shield", weight: 100, value: 15 },
  "holy-water": { id: "holy-water", name: "HOLY WATER VIAL", kind: "misc", weight: 10, value: 25 },
  "flask-of-oil": { id: "flask-of-oil", name: "FLASK OF OIL", kind: "misc", weight: 30, value: 1 },
  "brass-mirror": { id: "brass-mirror", name: "BRASS MIRROR", kind: "misc", weight: 10, value: 10 },
  "silver-mirror": { id: "silver-mirror", name: "SILVER MIRROR", kind: "misc", weight: 10, value: 20 },
  "holy-symbol": { id: "holy-symbol", name: "WOODEN HOLY SYMBOL", kind: "misc", weight: 30, value: 1 },
} as const satisfies Record<string, ItemDef>;

export type ItemId = WeaponId | MissileId | ArmourId | keyof typeof extras;

/** Darts are sold by the four and javelins by the pair. [C64] */
const THROWN_BUNDLE: Partial<Record<MissileId, number>> = { dart: 4, javelin: 2 };

function buildCatalogue(): Record<ItemId, ItemDef> {
  const out: Record<string, ItemDef> = { ...extras };
  for (const [id, def] of Object.entries(WEAPONS)) out[id] = { id, name: def.name, kind: "weapon", weight: def.weight, value: def.value };
  for (const [id, def] of Object.entries(ARMOURS)) out[id] = { id, name: def.name, kind: "armour", weight: def.weight, value: def.value };
  for (const [id, def] of Object.entries(MISSILES)) {
    out[id] = { id, name: def.name, kind: "missile", weight: def.weight, value: def.value, bundle: THROWN_BUNDLE[id as MissileId] };
  }
  return out as Record<ItemId, ItemDef>;
}

/** Everything that can be carried, by id. */
export const ITEMS: Readonly<Record<ItemId, ItemDef>> = buildCatalogue();

/** One line of a character's pack: a thing, how many for things that stack, and whether it is readied. */
export interface OwnedItem {
  id: ItemId;
  count?: number;
  readied?: boolean;
}

/** A character carries at most 16 different things. [FAQ 7.10] */
export const ITEM_SLOTS = 16;

/** True for things of which several share one line of the pack: arrows, quarrels, darts and javelins. */
export function stacks(id: ItemId): boolean {
  const def = ITEMS[id];
  return def.kind === "ammo" || def.bundle !== undefined;
}

/** Put a thing in a character's pack. Arrows and the like go on the pile. Returns false if the pack is full. */
export function giveItem(ch: Character, id: ItemId, count = 1): boolean {
  const pack = ch.items ?? [];
  const pile = stacks(id) ? pack.find((i) => i.id === id) : undefined;
  if (pile) {
    pile.count = (pile.count ?? 1) + count;
    syncGear(ch);
    return true;
  }
  if (pack.length >= ITEM_SLOTS) return false;
  pack.push(stacks(id) || count > 1 ? { id, count } : { id });
  ch.items = pack;
  return true;
}

/** Take the thing at a place in the pack out of it. */
export function removeItem(ch: Character, index: number): OwnedItem | undefined {
  const [gone] = (ch.items ?? []).splice(index, 1);
  if (ch.items && ch.items.length === 0) delete ch.items;
  if (gone?.readied) syncGear(ch);
  return gone;
}

/** What a pack line weighs, in coins. */
export function itemWeight(owned: OwnedItem): number {
  return ITEMS[owned.id].weight * (owned.count ?? 1);
}

/** The pack line as the game lists it: `SHORT SWORD`, `40 ARROW(S)`, `4 DART`. [C64] */
export function itemLabel(owned: OwnedItem): string {
  return stackLabel(owned.id, owned.count ?? 1);
}

/** A thing and how many of it, as shops and packs name it. */
export function stackLabel(id: ItemId, count: number): string {
  const def = ITEMS[id];
  if (def.kind === "ammo") return `${count} ${def.name}(S)`;
  return stacks(id) ? `${count} ${def.name}` : def.name;
}

// --------------------------------------------------------------- readying

/**
 * Whether a character's classes allow it to use a thing. Fighters use
 * everything. Clerics fight with club, flail, hammer, mace or staff and
 * wear any armour. Magic-users have dagger, darts and staff and wear
 * nothing. Thieves have club, dagger, darts, short bow, sling and the
 * one-handed swords, wear leather and may carry a shield. A character of
 * several classes has what any of them allows. [FAQ 7.7]
 */
export function canUse(ch: Character, id: ItemId): boolean {
  const def = ITEMS[id];
  if (def.kind === "misc") return true;
  const allowed = (cls: Character["classes"][number]): boolean => {
    if (cls === "fighter") return true;
    if (def.kind === "ammo") return cls === "thief" && id === "arrow";
    if (cls === "cleric") {
      if (def.kind === "armour" || def.kind === "shield") return true;
      return ["club", "flail", "hammer", "mace", "quarter-staff"].includes(id);
    }
    if (cls === "magic-user") return ["dagger", "dart", "quarter-staff"].includes(id);
    if (def.kind === "armour") return id === "leather";
    if (def.kind === "shield") return true;
    return ["club", "dagger", "dart", "short-bow", "sling", "short-sword", "broad-sword", "long-sword"].includes(id);
  };
  return ch.classes.some(allowed);
}

/** The kind of place a readied thing takes: one hand weapon, one missile weapon, one armour, one shield; ammunition by its kind. */
function slot(id: ItemId): string {
  const { kind } = ITEMS[id];
  return kind === "ammo" ? `ammo:${id}` : kind;
}

/**
 * READY: ready the thing at a place in the pack, or put it away if it is
 * readied. Readying takes the place of whatever was readied of the same
 * kind. Returns false if the character cannot use the thing. [C64]
 * `items-readied.png` for the list; the limits are [FAQ 7.7].
 */
export function toggleReady(ch: Character, index: number): boolean {
  const owned = ch.items?.[index];
  if (!owned || ITEMS[owned.id].kind === "misc") return false;
  if (owned.readied) {
    delete owned.readied;
    syncGear(ch);
    return true;
  }
  if (!canUse(ch, owned.id)) return false;
  for (const other of ch.items ?? []) if (other.readied && slot(other.id) === slot(owned.id)) delete other.readied;
  owned.readied = true;
  syncGear(ch);
  return true;
}

/** Work out what a character fights with from the things readied in its pack. */
export function syncGear(ch: Character): void {
  const pack = ch.items ?? [];
  // A character that has never had a pack keeps whatever it was lent.
  if (pack.length === 0 && !ch.gear?.packed) return;
  const gear: Gear = { packed: true };
  const readied = pack.filter((i) => i.readied);
  for (const owned of readied) {
    const kind = ITEMS[owned.id].kind;
    if (kind === "weapon") gear.weapon = owned.id as WeaponId;
    else if (kind === "armour") gear.armour = owned.id as ArmourId;
    else if (kind === "shield") gear.shield = true;
    else if (kind === "missile") gear.missile = owned.id as MissileId;
  }
  if (gear.missile) {
    const needs = MISSILES[gear.missile].ammunition;
    if (needs === "self") gear.ammo = readied.find((i) => i.id === gear.missile)?.count ?? 1;
    // A sling's stones are picked up as needed. [Decision]
    else if (needs === "none") gear.ammo = 999;
    else gear.ammo = readied.find((i) => i.id === needs)?.count ?? 0;
  }
  if (readied.length === 0) delete ch.gear;
  else ch.gear = gear;
}

/** After a fight: what was shot or thrown is gone from the pack. */
export function spendAmmo(ch: Character, left: number): void {
  const missile = ch.gear?.missile;
  if (!ch.gear?.packed || !missile) return;
  const needs = MISSILES[missile].ammunition;
  if (needs === "none") return;
  const id: ItemId = needs === "self" ? missile : needs;
  const at = (ch.items ?? []).findIndex((i) => i.readied && i.id === id);
  if (at < 0) return;
  if (left <= 0) removeItem(ch, at);
  else ch.items![at]!.count = left;
  syncGear(ch);
}

// ------------------------------------------------------------------ shops

/** What a shop gives for a thing: half its value, a twentieth for arrows and quarrels. [FAQ 9.1] */
export function sellPrice(owned: OwnedItem): number {
  const def = ITEMS[owned.id];
  const count = owned.count ?? 1;
  if (def.kind === "ammo") return Math.floor((def.value * count) / (def.bundle ?? 1) / 20);
  return Math.floor((def.value * count) / (def.bundle ?? 1) / 2);
}

/**
 * After paying in a shop a character's coins are changed up: everything
 * it has becomes platinum and gold, with what is left over in silver and
 * copper. [C64]: 120 gold less one became 23 platinum and 4 gold.
 */
export function changeUp(ch: Character): void {
  const purse = purseOf(ch);
  let copper = 0;
  for (const kind of ["copper", "silver", "electrum", "gold", "platinum"] as const) copper += purse[kind] * IN_GOLD[kind] * 200;
  copper = Math.round(copper);
  const platinum = Math.floor(copper / 1000);
  copper -= platinum * 1000;
  const gold = Math.floor(copper / 200);
  copper -= gold * 200;
  const silver = Math.floor(copper / 10);
  copper -= silver * 10;
  ch.gold = gold;
  const rest: Partial<Coins> = { platinum, silver, copper, gems: purse.gems, jewelry: purse.jewelry };
  for (const kind of COIN_KINDS) if (!rest[kind]) delete rest[kind];
  if (Object.keys(rest).length > 0) ch.purse = rest;
  else delete ch.purse;
}

/** What a gem is worth when a shop looks at it: 1d100 on the FAQ's table. [FAQ 9.1] */
export function gemValue(roll: number): number {
  if (roll <= 25) return 10;
  if (roll <= 50) return 50;
  if (roll <= 70) return 100;
  if (roll <= 90) return 500;
  if (roll <= 99) return 1000;
  return 5000;
}

/** The range a piece of jewelry's value falls in, by 1d100. [FAQ 9.1] */
export function jewelryRange(roll: number): [number, number] {
  if (roll <= 10) return [100, 999];
  if (roll <= 20) return [200, 1199];
  if (roll <= 40) return [300, 1799];
  if (roll <= 50) return [500, 2999];
  if (roll <= 70) return [1000, 5999];
  if (roll <= 90) return [2000, 7999];
  return [2000, 11999];
}

/** What each kind of shop sells, in the order of its list. [C64] for the arms shop, [FAQ 6.2.2] for the others. */
export const SHOP_STOCK: Readonly<Record<string, readonly ItemId[]>> = {
  arms: [
    "battle-axe", "hand-axe", "bardiche", "bec-de-corbin", "bill-guisarme", "bo-stick", "club", "dagger", "dart", "fauchard",
    "fauchard-fork", "flail", "military-fork", "glaive", "glaive-guisarme", "guisarme", "guisarme-voulge", "halberd",
    "lucern-hammer", "hammer", "javelin", "jo-stick", "mace", "morning-star", "partisan", "military-pick", "awl-pike", "quarrel",
    "ranseur", "scimitar", "spear", "spetum", "quarter-staff", "bastard-sword", "broad-sword", "long-sword", "short-sword",
    "two-handed-sword", "trident", "voulge", "composite-long-bow", "composite-short-bow", "long-bow", "short-bow", "sling",
    "light-crossbow", "arrow", "leather", "padded", "studded-leather", "ring-mail", "scale-mail", "chain-mail", "splint-mail",
    "banded-mail", "plate-mail", "shield",
  ],
  general: ["brass-mirror", "silver-mirror", "holy-symbol", "flask-of-oil", "holy-water"],
};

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
  // Gear worked out from the pack has been weighed with the pack.
  if (gear?.packed) return weight;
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
