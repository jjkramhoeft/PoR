import { describe, expect, it } from "vitest";
import { Scripted, fight, hero } from "../combat/testkit";
import { computerAct } from "../combat/ai";
import { Game } from "../core/game";
import { Rng } from "../core/rng";
import { type Commission, clerkSteps, registerHireling } from "../events/commissions";
import type { AreaEvents, Step } from "../events/script";
import { C } from "../gfx/palette";
import { type Character, armourClass, damageText, movement, thac0 } from "../rules/character";
import { canTrain, classExperience, classThac0, levelCap, train } from "../rules/levels";
import {
  ITEMS,
  SHOP_STOCK,
  canUse,
  changeUp,
  gemValue,
  giveItem,
  jewelryRange,
  purseOf,
  sellPrice,
  spendAmmo,
  toggleReady,
  wealthInGold,
  weightCarried,
} from "../rules/money";
import { knownSpells } from "../rules/spells";
import { E } from "../world/area";
import { type AreaSettings, AreaBuilder } from "../world/builder";
import { STONE } from "../world/walls";
import { Camp } from "./camp";
import { Explore } from "./explore";
import { TrainingHall } from "./hall";
import { ItemList } from "./items";
import { Picker } from "./picker";
import { CharacterSheet } from "./sheet";
import { Shop } from "./shop";
import { TitleState } from "./title";

function keys(game: Game, ...list: string[]): void {
  for (const key of list) game.key(key);
}

function pack(ch: Character, ...ids: Parameters<typeof giveItem>[1][]): Character {
  for (const id of ids) giveItem(ch, id);
  return ch;
}

describe("what a character can use and ready", () => {
  it("keeps each class to its own weapons and armour", () => {
    const cleric = hero("C", ["cleric"]);
    const mage = hero("M", ["magic-user"]);
    const thief = hero("T", ["thief"]);
    expect(canUse(hero("F"), "two-handed-sword")).toBe(true);
    expect(canUse(cleric, "mace") && canUse(cleric, "plate-mail") && canUse(cleric, "shield")).toBe(true);
    expect(canUse(cleric, "long-sword")).toBe(false);
    expect(canUse(mage, "dagger") && canUse(mage, "dart") && canUse(mage, "quarter-staff")).toBe(true);
    expect(canUse(mage, "leather") || canUse(mage, "shield") || canUse(mage, "mace")).toBe(false);
    expect(canUse(thief, "short-bow") && canUse(thief, "leather") && canUse(thief, "long-sword")).toBe(true);
    expect(canUse(thief, "chain-mail") || canUse(thief, "long-bow")).toBe(false);
    // A character of two classes has what either allows.
    expect(canUse(hero("X", ["cleric", "magic-user"]), "dagger")).toBe(true);
  });

  it("works out what a character fights with from the things readied in its pack", () => {
    const ch = pack(hero("F"), "long-sword", "chain-mail", "shield", "mace");
    expect(ch.gear).toBeUndefined();
    expect(toggleReady(ch, 0) && toggleReady(ch, 1) && toggleReady(ch, 2)).toBe(true);
    expect(ch.gear).toMatchObject({ weapon: "long-sword", armour: "chain-mail", shield: true });
    expect(armourClass(ch)).toBe(4);
    expect(damageText(ch)).toBe("1D8");
    expect(movement(ch)).toBe(9);
    // Another hand weapon takes the first one's place.
    toggleReady(ch, 3);
    expect(ch.items!.map((i) => i.readied === true)).toEqual([false, true, true, true]);
    expect(ch.gear?.weapon).toBe("mace");
    // Readied things are weighed once, with the pack.
    expect(weightCarried(ch)).toBe(60 + 300 + 100 + 100 + ch.gold);
    toggleReady(ch, 3);
    toggleReady(ch, 1);
    toggleReady(ch, 2);
    expect(ch.gear).toBeUndefined();
    expect(armourClass(ch)).toBe(10);
  });

  it("will not ready what the class cannot use", () => {
    const mage = pack(hero("M", ["magic-user"]), "chain-mail", "dagger");
    expect(toggleReady(mage, 0)).toBe(false);
    expect(toggleReady(mage, 1)).toBe(true);
    expect(mage.gear).toMatchObject({ weapon: "dagger" });
  });

  it("counts readied arrows as a bow's ammunition and takes those shot out of the pack", () => {
    const archer = hero("A");
    giveItem(archer, "short-bow");
    giveItem(archer, "arrow", 10);
    toggleReady(archer, 0);
    expect(archer.gear).toMatchObject({ missile: "short-bow", ammo: 0 });
    toggleReady(archer, 1);
    expect(archer.gear?.ammo).toBe(10);
    spendAmmo(archer, 4);
    expect(archer.items![1]).toMatchObject({ id: "arrow", count: 4 });
    spendAmmo(archer, 0);
    expect(archer.items).toHaveLength(1);
    expect(archer.gear?.ammo).toBe(0);
  });
});

describe("prices and money in shops", () => {
  it("sells the arms shop's goods at the C64's prices", () => {
    expect(SHOP_STOCK.arms).toHaveLength(57);
    expect(ITEMS["long-sword"].value).toBe(15);
    expect(ITEMS["plate-mail"].value).toBe(400);
    expect(ITEMS.arrow.bundle).toBe(10);
    expect(ITEMS.dart.bundle).toBe(4);
  });

  it("buys things back at half their value, arrows at a twentieth", () => {
    expect(sellPrice({ id: "plate-mail" })).toBe(200);
    expect(sellPrice({ id: "long-sword" })).toBe(7);
    expect(sellPrice({ id: "arrow", count: 40 })).toBe(0);
    expect(sellPrice({ id: "arrow", count: 400 })).toBe(2);
  });

  it("changes a character's coins up into platinum and gold", () => {
    const ch = hero("C", ["fighter"], { gold: 119 });
    changeUp(ch);
    // As seen on the C64: 120 gold less one became 23 platinum and 4 gold.
    expect(purseOf(ch)).toMatchObject({ platinum: 23, gold: 4 });
    expect(wealthInGold(ch)).toBe(119);
  });

  it("values gems and jewelry by the FAQ's tables", () => {
    expect([1, 26, 51, 71, 91, 100].map(gemValue)).toEqual([10, 50, 100, 500, 1000, 5000]);
    expect(jewelryRange(5)).toEqual([100, 999]);
    expect(jewelryRange(95)).toEqual([2000, 11999]);
  });
});

describe("experience levels", () => {
  it("needs the experience for the next level, split between a character's classes", () => {
    const fighter = hero("F", ["fighter"], { exp: 2000 });
    expect(canTrain(fighter, "fighter")).toBe(false);
    fighter.exp = 2001;
    expect(canTrain(fighter, "fighter")).toBe(true);
    const both = hero("X", ["fighter", "thief"], { exp: 3000 });
    expect(classExperience(both)).toBe(1500);
    expect(canTrain(both, "thief")).toBe(true);
    expect(canTrain(both, "fighter")).toBe(false);
  });

  it("gains hit points by the class's die and cuts back experience for two levels at once", () => {
    const fighter = hero("F", ["fighter"], { exp: 9000 });
    const gained = train(fighter, "fighter", new Scripted(7));
    expect(gained).toBe(7);
    expect(fighter).toMatchObject({ levels: [2], hpMax: 17, hp: 17, exp: 4000 });
    expect(thac0(fighter)).toBe(19);
    // Two classes: the die and both classes' bonuses, halved.
    const both = hero("X", ["fighter", "thief"], { exp: 3000 });
    expect(train(both, "thief", new Scripted(5))).toBe(2);
    expect(both.levels).toEqual([1, 2]);
  });

  it("stops at the game's caps and at a race's own", () => {
    expect(levelCap(hero("C", ["cleric"]), "cleric")).toBe(6);
    expect(levelCap(hero("F"), "fighter")).toBe(8);
    expect(levelCap(hero("T", ["thief"]), "thief")).toBe(9);
    expect(levelCap(hero("E", ["fighter"], { race: "elf" }), "fighter")).toBe(5);
    expect(levelCap(hero("H", ["cleric", "fighter"], { race: "half-elf" }), "cleric")).toBe(5);
    expect(classThac0("fighter", 8)).toBe(13);
    expect(classThac0("magic-user", 1)).toBe(21);
  });
});

describe("the list of a character's things", () => {
  function open(ch: Character, shop = false): { game: Game; list: ItemList; other: Character } {
    const game = new Game();
    game.push(new TitleState(game));
    const other = hero("OTHER");
    const list = new ItemList(game, ch, { party: [ch, other], shop });
    game.push(list);
    return { game, list, other };
  }

  it("lists each thing with YES or NO and readies it", () => {
    const ch = pack(hero("OSWIN", ["cleric"]), "quarter-staff");
    const { game, list } = open(ch);
    expect(list.rows).toEqual(["NO  QUARTER STAFF"]);
    expect(list.commandLine).toBe("READY TRADE DROP HALVE JOIN EXIT");
    game.draw();
    keys(game, "R", "enter");
    expect(list.rows).toEqual(["YES QUARTER STAFF"]);
    expect(damageText(ch)).toBe("1D6");
    // The EXIT row gives the command line back.
    keys(game, "down", "enter");
    expect(list.showing).toBe("bar");
    game.key("E");
    expect(game.top?.name).toBe("title");
  });

  it("halves and joins piles, hands things over and drops them", () => {
    const ch = hero("ANNA");
    giveItem(ch, "arrow", 20);
    giveItem(ch, "dagger");
    const { game, list, other } = open(ch);
    keys(game, "H", "enter", "escape");
    expect(list.rows).toEqual(["NO  10 ARROW(S)", "NO  10 ARROW(S)", "NO  DAGGER"]);
    keys(game, "J", "enter", "escape");
    expect(list.rows).toEqual(["NO  20 ARROW(S)", "NO  DAGGER"]);
    keys(game, "T", "down", "enter");
    expect(list.commandLine).toBe("TRADE WITH WHOM?");
    game.draw();
    game.key("enter");
    expect(other.items).toEqual([{ id: "dagger" }]);
    keys(game, "escape", "D", "enter");
    expect(ch.items).toBeUndefined();
  });

  it("sells in a shop, after asking, and changes the money up", () => {
    const ch = pack(hero("ANNA", ["fighter"], { gold: 3 }), "plate-mail");
    const { game, list } = open(ch, true);
    expect(list.commandLine).toBe("READY TRADE DROP HALVE JOIN SELL ID EXIT");
    keys(game, "S", "enter");
    expect(list.commandLine).toBe("SELL FOR 200 GOLD: YES NO");
    game.key("Y");
    expect(ch.items).toBeUndefined();
    expect(purseOf(ch)).toMatchObject({ platinum: 40, gold: 3 });
  });

  it("is reached from the sheet, which also trades and drops money", () => {
    const game = new Game();
    game.push(new TitleState(game));
    const rich = pack(hero("ANNA", ["fighter"], { gold: 50 }), "dagger");
    const poor = hero("BRON", ["fighter"], { gold: 0 });
    const sheet = new CharacterSheet(game, rich, { party: [rich, poor] });
    game.push(sheet);
    game.draw();
    game.key("I");
    expect(game.top).toBeInstanceOf(ItemList);
    keys(game, "E", "T", "enter", "enter", "2", "0", "enter", "escape");
    expect([rich.gold, poor.gold]).toEqual([30, 20]);
    keys(game, "D", "enter", "5", "enter", "escape");
    expect(rich.gold).toBe(25);
    // Without a party there is nothing to handle: a sheet opened to be looked at.
    game.push(new CharacterSheet(game, rich));
    game.key("I");
    expect(game.top).toBeInstanceOf(CharacterSheet);
  });
});

describe("shops and temples", () => {
  function shop(party: Character[], stock = SHOP_STOCK.arms): { game: Game; shop: Shop; closed: () => boolean } {
    const game = new Game();
    game.push(new TitleState(game));
    let closed = false;
    const s = new Shop(game, { party, rng: new Scripted(), stock, onClose: () => (closed = true) });
    game.push(s);
    return { game, shop: s, closed: () => closed };
  }

  it("offers BUY VIEW POOL APPRAISE EXIT and lists its goods sixteen to a page", () => {
    const { game, shop: s } = shop([hero("ANNA", ["fighter"], { gold: 120 })]);
    expect(s.commandLine).toBe("BUY VIEW POOL APPRAISE EXIT");
    game.draw();
    game.key("B");
    expect(s.commandLine).toBe("ITEMS: NEXT PREVIOUS BUY EXIT");
    expect(s.goods).toHaveLength(16);
    expect(s.goods.slice(0, 2)).toEqual(["BATTLE AXE 5", "HAND AXE 1"]);
    expect(s.goods[8]).toBe("4 DART 1");
    game.draw();
    keys(game, "N", "N");
    expect(s.goods[0]).toBe("QUARTER STAFF 1");
    expect(s.goods[14]).toBe("10 ARROW(S) 1");
    game.key("P");
    expect(s.goods[11]).toBe("20 QUARREL(S) 1");
  });

  it("sells to the chosen character and changes its money up", () => {
    const anna = hero("ANNA", ["fighter"], { gold: 120 });
    const { game, shop: s } = shop([anna]);
    keys(game, "B", "N", "N", "B");
    expect(s.commandLine).toBe("BUY WHICH ITEM");
    game.key("enter");
    expect(anna.items).toEqual([{ id: "quarter-staff" }]);
    expect(purseOf(anna)).toMatchObject({ platinum: 23, gold: 4 });
    // Ten arrows for a gold piece, on one line of the pack.
    for (let i = 0; i < 14; i++) game.key("down");
    keys(game, "enter", "enter");
    expect(anna.items![1]).toEqual({ id: "arrow", count: 20 });
    expect(wealthInGold(anna)).toBe(117);
  });

  it("sells nothing to those who cannot pay, unless the pool can", () => {
    const poor = hero("POOR", ["fighter"], { gold: 2 });
    const rich = hero("RICH", ["fighter"], { gold: 500 });
    const { game, shop: s } = shop([poor, rich]);
    keys(game, "B", "N", "N", "B", "down", "enter");
    expect(poor.items).toBeUndefined();
    keys(game, "escape", "escape");
    game.key("P");
    expect(s.commandLine).toBe("BUY VIEW TAKE POOL SHARE APPRAISE EXIT");
    expect(s.pool.gold).toBe(502);
    keys(game, "B", "N", "N", "B", "down", "enter");
    expect(poor.items).toEqual([{ id: "bastard-sword" }]);
    expect(s.pool.gold).toBe(477);
    // Leaving deals the pool out.
    keys(game, "escape", "escape", "E");
    expect(poor.gold + rich.gold).toBe(477);
  });

  it("appraises a gem and buys it if the party agrees", () => {
    const ch = hero("ANNA", ["fighter"], { gold: 0, purse: { gems: 2 } });
    const game = new Game();
    game.push(new TitleState(game));
    const s = new Shop(game, { party: [ch], rng: new Scripted(60), stock: SHOP_STOCK.general, onClose: () => {} });
    game.push(s);
    game.key("A");
    expect(s.message.join(" ").trim()).toBe("THE GEM IS VALUED AT 100 GOLD PIECES.");
    expect(s.commandLine).toBe("SELL IT: YES NO");
    game.draw();
    game.key("Y");
    expect(purseOf(ch)).toMatchObject({ gems: 1, platinum: 20 });
  });

  it("heals in a temple for the FAQ's prices", () => {
    const hurt = hero("HURT", ["fighter"], { hp: 1, gold: 250 });
    const game = new Game();
    game.push(new TitleState(game));
    const temple = new Shop(game, { party: [hurt], rng: new Scripted(6), onClose: () => {} });
    game.push(temple);
    expect(temple.commandLine).toBe("HEAL VIEW POOL APPRAISE EXIT");
    game.key("H");
    const list = game.top as Picker;
    expect(list.items[2]).toEqual({ label: "CURE LIGHT WOUNDS", note: "100" });
    keys(game, "down", "down", "H");
    expect(hurt.hp).toBe(7);
    expect(wealthInGold(hurt)).toBe(150);
    expect(temple.message).toEqual(["", "HURT RECEIVES CURE LIGHT WOUNDS"]);
    // Raise Dead always works and costs a point of constitution.
    const dead = hero("DEAD", ["fighter"], { hp: 0, status: "dead", gold: 6000 });
    const t2 = new Shop(game, { party: [dead], rng: new Scripted(), onClose: () => {} });
    game.push(t2);
    keys(game, "H", "down", "down", "down", "down", "down", "down", "H");
    expect(dead).toMatchObject({ status: "okay", hp: 1 });
    expect(dead.abilities.con).toBe(9);
  });
});

describe("the training hall", () => {
  function hall(party: Character[], hirelings: (() => Character)[] = [], roll = 6): { game: Game; hall: TrainingHall } {
    const game = new Game();
    game.push(new TitleState(game));
    const h = new TrainingHall(game, { party, rng: new Scripted(roll), classes: ["fighter", "magic-user"], hirelings, onClose: () => {} });
    game.push(h);
    return { game, hall: h };
  }

  it("asks WHO TRAINS? and trains one who has the experience and the gold", () => {
    const ready = hero("READY", ["fighter"], { exp: 2500, gold: 1200 });
    const broke = hero("BROKE", ["fighter"], { exp: 2500, gold: 10 });
    const green = hero("GREEN", ["fighter"], { exp: 10, gold: 5000 });
    const { game, hall: h } = hall([ready, broke, green]);
    expect(h.choices).toEqual(["TRAIN CHARACTER", "VIEW CHARACTER", "REMOVE CHARACTER FROM PARTY", "BEGIN ADVENTURING"]);
    game.draw();
    game.key("enter");
    expect(h.commandLine).toBe("WHO TRAINS?");
    game.draw();
    game.key("enter");
    expect(ready).toMatchObject({ levels: [2], hpMax: 16 });
    expect(wealthInGold(ready)).toBe(200);
    expect(h.message).toEqual(["READY IS NOW A LEVEL 2 FIGHTER", "AND GAINS 6 HIT POINTS."]);
    // The others are sent away with nothing said.
    keys(game, "enter", "down", "enter");
    keys(game, "enter", "down", "down", "enter");
    expect(broke.levels).toEqual([1]);
    expect(green.levels).toEqual([1]);
  });

  it("lets a magic-user pick a new spell for the level gained", () => {
    const mage = hero("MAGE", ["magic-user"], { exp: 2600, gold: 1000 });
    const { game } = hall([mage], [], 3);
    keys(game, "enter", "enter");
    const list = game.top as Picker;
    expect(list.items.map((i) => i.label)).toContain("MAGIC MISSILE");
    expect(list.items.map((i) => i.label)).not.toContain("SLEEP");
    expect(list.items.map((i) => i.label)).not.toContain("FIREBALL");
    for (let i = 0; i < 5; i++) game.key("down");
    game.key("L");
    expect(knownSpells(mage).map((s) => s.name)).toEqual(["DETECT MAGIC", "READ MAGIC", "SHIELD", "SLEEP", "MAGIC MISSILE"]);
  });

  it("does not train a class the hall does not teach", () => {
    const thief = hero("THIEF", ["thief"], { exp: 5000, gold: 2000 });
    const { game } = hall([thief]);
    keys(game, "enter", "enter");
    expect(thief.levels).toEqual([1]);
  });

  it("hires up to two, who join as members the computer plays", () => {
    const make = (name: string) => () => hero(name, ["fighter"], { levels: [2] });
    const party = [hero("ANNA")];
    const { game, hall: h } = hall(party, [make("GARRIK"), make("MAEVE")]);
    game.key("A");
    expect((game.top as Picker).items.map((i) => i.label)).toEqual(["GARRIK", "MAEVE"]);
    game.key("H");
    expect(party.map((ch) => [ch.name, ch.npc === true])).toEqual([
      ["ANNA", false],
      ["GARRIK", true],
    ]);
    keys(game, "A", "down", "H");
    expect(party).toHaveLength(3);
    // With both places taken nobody more can be hired.
    expect(h.choices).not.toContain("ADD CHARACTER TO PARTY");
  });

  it("has a hireling run when it has lost half its hit points", () => {
    const npc = hero("GARRIK", ["fighter"], { npc: true, gear: { weapon: "long-sword" } });
    const { fight: f, all } = fight([[hero("ANNA"), 1, 2], [npc, 2, 2], ["orc", 8, 2]], [6, 5, 1]);
    const [, garrik] = all as [(typeof all)[0], (typeof all)[0]];
    expect(garrik.control).toBe("computer");
    garrik.hp = 5;
    for (let who = f.next(); who && f.round < 2; who = f.next()) f.quit(who);
    expect(garrik.fleeing).toBe(true);
    garrik.initiative = 1;
    garrik.moveLeft = 24;
    const before = { x: garrik.x, y: garrik.y };
    computerAct(f, garrik);
    expect(garrik.x !== before.x || garrik.y !== before.y || garrik.state === "fled").toBe(true);
  });
});

describe("services met on the map", () => {
  const SETTINGS: AreaSettings = {
    wallSet: "test",
    sky: C.Cyan,
    ground: C.Green,
    ceiling: C.Black,
    floor: C.DarkGrey,
    areaMapAllowed: true,
    start: { x: 0, y: 1, facing: E },
  };

  function walk(scripts: Record<string, Step[]>, party: Character[], seed = 4): { game: Game; explore: Explore } {
    const events: AreaEvents = { scripts, squares: Object.keys(scripts).map((event, i) => ({ x: i + 1, y: 1, on: "enter" as const, event })) };
    const area = new AreaBuilder("row", "ROW", 8, 3).box(0, 0, 7, 2, STONE).build({ ...SETTINGS, events });
    const game = new Game();
    game.push(new TitleState(game));
    const explore = new Explore(game, { area, party, rng: new Rng(seed) });
    game.push(explore);
    for (let i = 0; i < 10; i++) game.key("space");
    game.key("M");
    return { game, explore };
  }

  it("opens a shop from an event and comes back to the map when it is left", () => {
    const party = [hero("ANNA", ["fighter"], { gold: 30 })];
    const { game, explore } = walk(
      { shop: [{ do: "text", text: "'CAN I SHOW YOU OUR WARES?'", clear: true }, { do: "ask", prompt: "", yes: [{ do: "shop", stock: "arms" }], no: [] }, { do: "set", flag: "left", to: 1 }] },
      party,
    );
    game.key("up");
    expect(explore.commandLine).toBe("YES NO");
    game.key("Y");
    expect(game.top).toBeInstanceOf(Shop);
    expect(explore.flags.left).toBeUndefined();
    game.key("E");
    expect(game.top).toBe(explore);
    expect(explore.flags.left).toBe(1);
  });

  it("is shut at night", () => {
    const steps: Step[] = [{ do: "if", test: { daytime: true }, then: [{ do: "set", flag: "open", to: 1 }], else: [{ do: "set", flag: "shut", to: 1 }] }];
    const day = walk({ door: steps }, [hero("ANNA")]);
    day.game.key("up");
    expect(day.explore.flags).toMatchObject({ open: 1 });
    const night = walk({ door: steps }, [hero("ANNA")]);
    night.explore.clock.advance(15 * 60);
    night.game.key("up");
    expect(night.explore.flags).toMatchObject({ shut: 1 });
  });

  it("asks who pays for the inn and gives a camp nothing disturbs", () => {
    const anna = hero("ANNA", ["fighter"], { gold: 3 });
    const bron = hero("BRON", ["fighter"], { gold: 20 });
    const inn: Step[] = [{ do: "pay", gold: 5, paid: [{ do: "inn" }], refused: [{ do: "text", text: "'NO COIN, NO BED.'", clear: true }] }];
    const { game, explore } = walk({ inn }, [anna, bron]);
    game.key("up");
    expect(explore.commandLine).toBe("WHO WILL PAY?");
    game.draw();
    // Anna cannot pay.
    game.key("enter");
    expect(explore.message).toEqual(["'NO COIN, NO BED.'"]);
    // Step out and in again; this time Bron pays.
    keys(game, "down", "up", "down", "up", "down", "enter");
    expect(wealthInGold(bron)).toBe(15);
    const before = explore.clock.minutes;
    const camp = game.top as Camp;
    expect(camp).toBeInstanceOf(Camp);
    keys(game, "R", "home", "R");
    camp.finishRest();
    expect(camp.showing).toBe("camp");
    expect(explore.clock.minutes).toBe(before + 24 * 60);
    game.key("E");
    expect(game.top).toBe(explore);
  });

  it("takes a wager from the leader's gold", () => {
    const wager: Step[] = [
      {
        do: "wager",
        lose: 30,
        win: 20,
        lost: [{ do: "text", text: "LOST", clear: true }],
        won: [{ do: "text", text: "WON", clear: true }],
        kept: [{ do: "text", text: "KEPT", clear: true }],
      },
    ];
    const outcome = (roll: number): [string, number] => {
      const anna = hero("ANNA", ["fighter"], { gold: 50 });
      const game = new Game();
      game.push(new TitleState(game));
      const events: AreaEvents = { scripts: { wager }, squares: [{ x: 1, y: 1, on: "enter", event: "wager" }] };
      const area = new AreaBuilder("row", "ROW", 4, 3).box(0, 0, 3, 2, STONE).build({ ...SETTINGS, events });
      const explore = new Explore(game, { area, party: [anna], rng: new Scripted(roll) });
      game.push(explore);
      for (let i = 0; i < 10; i++) game.key("space");
      keys(game, "M", "up");
      expect(explore.commandLine).toBe("WAGER HOW MUCH GOLD 0");
      keys(game, "2", "0");
      expect(explore.commandLine).toBe("WAGER HOW MUCH GOLD 20");
      game.key("enter");
      return [explore.message.join(""), anna.gold];
    };
    expect(outcome(30)).toEqual(["LOST", 30]);
    expect(outcome(50)).toEqual(["WON", 70]);
    expect(outcome(51)).toEqual(["KEPT", 50]);
  });

  it("robs the party of a share of its money and of light things", () => {
    const anna = hero("ANNA", ["fighter"], { gold: 100, purse: { silver: 50 } });
    giveItem(anna, "dagger");
    giveItem(anna, "plate-mail");
    const { game } = walk({ thief: [{ do: "rob", percent: 20, itemChance: 100 }] }, [anna]);
    game.key("up");
    expect(purseOf(anna)).toMatchObject({ gold: 80, silver: 40 });
    // The dagger is light and goes; plate mail is too heavy to lift at any chance under 91.
    expect(anna.items).toEqual([{ id: "plate-mail" }]);
  });

  it("has the clerk pay for work done and offer what is open", () => {
    const commissions: Commission[] = [
      { id: "rats", title: "CLEAR THE CELLAR", terms: "'RATS. LOTS OF THEM.'", done: { flag: "rats" }, thanks: "'WELL DONE.'", reward: { coins: { gold: 40 }, experience: 30 } },
      { id: "wall", title: "MEND THE WALL", terms: "'STONES ARE BY THE GATE.'", offered: { flag: "commission.rats", atLeast: 1 }, done: { flag: "wall" }, thanks: "'SOLID WORK.'", reward: {} },
    ];
    const anna = hero("ANNA", ["fighter"], { gold: 0 });
    const { game, explore } = walk({ clerk: clerkSteps(commissions) }, [anna]);
    game.key("up");
    // Only the first is on offer until it has been taken.
    expect(explore.listChoices).toEqual(["CLEAR THE CELLAR", "NONE OF THEM"]);
    game.draw();
    game.key("enter");
    expect(explore.message).toEqual(["'RATS. LOTS OF THEM.'"]);
    expect(explore.flags["commission.rats"]).toBe(1);
    // Come back with the work done: paid first, then the next task is offered.
    explore.flags.rats = 1;
    keys(game, "down", "up", "down", "up");
    expect(explore.message).toEqual(["'WELL DONE.'"]);
    game.key("enter");
    expect(anna.exp).toBe(30);
    expect(game.top?.name).toBe("treasure");
    keys(game, "S", "E");
    expect(anna.gold).toBe(40);
    expect(explore.flags["commission.rats"]).toBe(2);
    expect(explore.listChoices).toEqual(["MEND THE WALL", "NONE OF THEM"]);
    keys(game, "down", "enter");
    // Nothing is paid twice.
    keys(game, "down", "up", "down", "up");
    expect(explore.listChoices).toEqual(["MEND THE WALL", "NONE OF THEM"]);
    expect(anna.gold).toBe(40);
  });

  it("hires from those registered for a hall", () => {
    registerHireling("test-garrik", () => hero("GARRIK", ["fighter"], { levels: [2] }));
    const party = [hero("ANNA")];
    const { game } = walk({ hall: [{ do: "training", classes: ["fighter"], hirelings: ["test-garrik", "nobody"] }] }, party);
    game.key("up");
    const hall = game.top as TrainingHall;
    expect(hall.choices).toContain("ADD CHARACTER TO PARTY");
    keys(game, "down", "down", "enter", "H");
    expect(party.map((ch) => ch.name)).toEqual(["ANNA", "GARRIK"]);
  });
});
