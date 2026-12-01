import { describe, expect, it } from "vitest";
import { hero } from "../combat/testkit";
import { Game } from "../core/game";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import { Session } from "../party/session";
import { castInCamp, effectNames } from "../rules/campMagic";
import { type Character, effectiveStrength, strengthOf } from "../rules/character";
import { freeSlots, passTime, restNeeded, restTick, restTimeText, restore, study, studyTime } from "../rules/rest";
import { SPELLS } from "../rules/spells";
import { SAVE_SLOTS, SaveStore, describeSave, exportSave, importSave } from "../save/saveGame";
import { DOOR_CLOSED, DOOR_LOCKED, E } from "../world/area";
import { Camp } from "./camp";
import { Explore } from "./explore";
import { Picker } from "./picker";
import { SpellBook } from "./spellBook";
import { TextScreen } from "./textScreen";
import { TitleState } from "./title";

const wise = (over: Partial<Character> = {}) =>
  hero("PRIEST", ["cleric"], { abilities: { str: 10, int: 10, wis: 14, dex: 10, con: 10, cha: 10 }, ...over });

describe("memorising", () => {
  it("takes four hours and a quarter of an hour for each first-level spell", () => {
    const priest = wise({ learning: ["c-bless", "c-curse"] });
    expect(studyTime(priest)).toBe(270);
    expect(restNeeded([hero("F"), priest])).toBe(270);
    expect(restTimeText(270)).toBe("REST TIME =  0 DAYS  4 HRS 30 MINS");
    expect(restTimeText(26 * 60 + 5)).toBe("REST TIME =  1 DAYS  2 HRS  5 MINS");
  });

  it("takes six hours of preparation for a third-level spell", () => {
    const mage = hero("M", ["magic-user"], { levels: [5], learning: ["m-fireball"] });
    expect(studyTime(mage)).toBe(360 + 45);
  });

  it("brings spells into memory in the order chosen, and keeps what a short rest finished", () => {
    const priest = wise({ learning: ["c-bless", "c-curse"] });
    expect(study(priest, 250)).toEqual([]);
    expect(study(priest, 5)).toEqual(["c-bless"]);
    expect(priest.memorised).toEqual(["c-bless"]);
    expect(studyTime(priest)).toBe(15);
    expect(study(priest, 15)).toEqual(["c-curse"]);
    expect(priest.learning).toBeUndefined();
    expect(priest.studied).toBeUndefined();
  });

  it("counts what is in memory and what is chosen against the spells a character can hold", () => {
    const priest = wise();
    expect(freeSlots(priest, "cleric")).toEqual([3, 0, 0]);
    priest.memorised = ["c-bless"];
    priest.learning = ["c-curse"];
    expect(freeSlots(priest, "cleric")).toEqual([1, 0, 0]);
    expect(freeSlots(priest, "magic-user")).toEqual([0, 0, 0]);
  });
});

describe("resting", () => {
  it("gives everyone a hit point for every 24 hours in camp", () => {
    const hurt = hero("HURT", ["fighter"], { hp: 3 });
    const out = hero("OUT", ["fighter"], { hp: 0, status: "unconscious" });
    const progress = { left: 48 * 60, rested: 0 };
    const rng = new Rng(1);
    for (let i = 0; i < 288; i++) restTick([hurt, out], progress, { quietMinutes: 0, interruptChance: 0 }, rng);
    expect(hurt.hp).toBe(4);
    // One hit point is enough to come round.
    expect(out).toMatchObject({ hp: 1, status: "okay" });
    expect(progress).toEqual({ left: 24 * 60, rested: 24 * 60 });
  });

  it("is only disturbed once the quiet time is used up", () => {
    const party = [hero("F")];
    const progress = { left: 600, rested: 0 };
    const rules = { quietMinutes: 10, interruptChance: 100 };
    const rng = new Rng(1);
    expect(restTick(party, progress, rules, rng).interrupted).toBe(false);
    expect(restTick(party, progress, rules, rng).interrupted).toBe(false);
    expect(restTick(party, progress, rules, rng).interrupted).toBe(true);
  });

  it("runs magic down with the clock", () => {
    const blessed = hero("B", ["fighter"], { effects: [{ kind: "bless", minutes: 6, level: 1 }] });
    passTime([blessed], 5);
    expect(effectNames(blessed)).toEqual(["BLESS"]);
    passTime([blessed], 1);
    expect(blessed.effects).toBeUndefined();
  });

  it("does not bring back the dead", () => {
    const dead = hero("D", ["fighter"], { hp: 0, status: "dead" });
    expect(restore(dead, 5)).toBe(0);
    expect(dead.status).toBe("dead");
  });
});

describe("casting outside a fight", () => {
  it("heals with Cure Light Wounds and uses the spell up", () => {
    const priest = wise({ memorised: ["c-cure-light-wounds"] });
    const hurt = hero("HURT", ["fighter"], { hp: 2 });
    const rng = new Rng(4);
    expect(castInCamp(priest, SPELLS["c-cure-light-wounds"], hurt, [priest, hurt], rng)).toBe(true);
    expect(hurt.hp).toBeGreaterThan(2);
    expect(priest.memorised).toEqual([]);
    expect(castInCamp(priest, SPELLS["c-cure-light-wounds"], hurt, [priest, hurt], rng)).toBe(false);
  });

  it("blesses the whole party, for six minutes", () => {
    const priest = wise({ memorised: ["c-bless"] });
    const other = hero("F");
    castInCamp(priest, SPELLS["c-bless"], priest, [priest, other], new Rng(1));
    expect(other.effects).toEqual([{ kind: "bless", minutes: 6, level: 1, n: undefined }]);
  });

  it("raises strength with Enlarge, on the sheet as in a fight", () => {
    const mage = hero("M", ["magic-user"], { levels: [3], memorised: ["m-enlarge"] });
    const fighter = hero("F");
    castInCamp(mage, SPELLS["m-enlarge"], fighter, [mage, fighter], new Rng(1));
    expect(effectiveStrength(fighter)).toEqual({ str: 18, percent: 51 });
    expect(strengthOf(fighter)).toBe("18(51)");
  });
});

describe("saved games", () => {
  it("keeps a game in each of ten lettered slots", () => {
    const store = new SaveStore();
    const game = new Explore(new Game(), { rng: new Rng(2) }).toSave();
    expect(SAVE_SLOTS).toHaveLength(10);
    expect(store.load("C")).toBeUndefined();
    expect(store.save("C", game)).toBe(true);
    expect(store.load("C")?.party.map((ch) => ch.name)).toEqual(demoParty().map((ch) => ch.name));
    expect(store.list().filter((s) => s.game).map((s) => s.slot)).toEqual(["C"]);
    expect(describeSave(game)).toBe("ALDRIC +5  DAY 1 0:00");
  });

  it("goes out to a file and comes back, and turns away what is not a saved game", () => {
    const game = new Explore(new Game(), { rng: new Rng(2) }).toSave();
    expect(importSave(exportSave(game))).toEqual(game);
    expect(importSave("not a save")).toBeUndefined();
    expect(importSave(JSON.stringify({ version: 99 }))).toBeUndefined();
  });

  it("goes on where the party was, with the clock, the party and the doors it had forced", () => {
    const game = new Game();
    const explore = new Explore(game, { rng: new Rng(2) });
    game.push(explore);
    for (let i = 0; i < 10; i++) game.key("space");
    game.key("M");
    game.key("up");
    game.key("up");
    explore.party[0]!.hp = 1;
    // The second timber shed is locked from the alley.
    expect(explore.area.door(12, 7, E)).toBe(DOOR_LOCKED);
    explore.area.unlock(12, 7, E);
    const saved = importSave(exportSave(explore.toSave()))!;

    const later = new Explore(new Game(), { restore: saved });
    expect(later.position).toEqual(explore.position);
    expect(later.clock.minutes).toBe(2);
    expect(later.party[0]).toMatchObject({ name: "ALDRIC", hp: 1 });
    expect(later.area.door(12, 7, E)).toBe(DOOR_CLOSED);
    // The saved party is a copy: the game that was saved is not changed by the one that goes on.
    later.party[0]!.hp = 9;
    expect(explore.party[0]!.hp).toBe(1);
  });
});

interface Camping {
  game: Game;
  explore: Explore;
  camp: Camp;
  saves: SaveStore;
}

function encamp(options: { party?: Character[]; seed?: number } = {}): Camping {
  const game = new Game();
  const saves = new SaveStore();
  const explore = new Explore(game, { rng: new Rng(options.seed ?? 3), saves, party: options.party });
  game.push(explore);
  for (let i = 0; i < 10; i++) game.key("space");
  game.key("E");
  return { game, explore, camp: game.top as Camp, saves };
}

function keys(game: Game, ...list: string[]): void {
  for (const key of list) game.key(key);
}

describe("the camp", () => {
  it("opens from ENCAMP with the camp menu, and the magic and alter menus under it", () => {
    const { game, camp } = encamp();
    expect(camp).toBeInstanceOf(Camp);
    expect(camp.commandLine).toBe("ENCAMP: SAVE VIEW MAGIC REST ALTER EXIT");
    expect(camp.message).toEqual(["YOU SET UP CAMP..."]);
    game.draw();
    game.key("M");
    expect(camp.commandLine).toBe("CAST MEMORIZE SCRIBE DISPLAY REST EXIT");
    keys(game, "E", "A");
    expect(camp.commandLine).toBe("ALTER: ORDER DROP SPEED ICON PICS EXIT");
    keys(game, "E", "E");
    expect(game.top?.name).toBe("explore");
  });

  it("chooses spells from the book, asks to confirm them and memorises them over a rest", () => {
    const { game, explore, camp } = encamp();
    // BRENNA the cleric, with wisdom 17, holds three first-level spells.
    keys(game, "down", "M", "M");
    const book = game.top as SpellBook;
    expect(book).toBeInstanceOf(SpellBook);
    expect(book.character.name).toBe("BRENNA");
    expect(book.commandLine).toBe("MEMORIZE EXIT");
    game.draw();
    game.key("M");
    expect(book.commandLine).toBe("PICK A SPELL TO MEMORIZE");
    expect(book.highlighted).toBe("BLESS");
    keys(game, "enter", "down", "down", "enter");
    expect(book.chosen).toEqual(["c-bless", "c-cure-light-wounds"]);
    // Up from the first spell goes round to EXIT, which gives the command line back.
    keys(game, "up", "up", "up");
    expect(book.highlighted).toBe("EXIT");
    game.key("enter");
    game.key("E");
    expect(book.showing).toBe("chosen");
    expect(book.commandLine).toBe("EXIT");
    game.key("E");
    expect(book.commandLine).toBe("CONFIRM: OKAY CANCEL");
    game.draw();
    game.key("O");
    expect(game.top).toBe(camp);
    expect(book.character.learning).toEqual(["c-bless", "c-cure-light-wounds"]);

    // The rest menu starts at what the party needs. [C64]
    game.key("R");
    expect(camp.commandLine).toBe("REST INCREASE DECREASE EXIT");
    expect(camp.message).toEqual(["REST TIME =  0 DAYS  4 HRS 30 MINS"]);
    keys(game, "I", "I", "D");
    expect(camp.message).toEqual(["REST TIME =  0 DAYS  4 HRS 35 MINS"]);
    game.key("D");
    const before = explore.clock.minutes;
    game.key("R");
    expect(camp.showing).toBe("resting");
    camp.finishRest();
    expect(explore.clock.minutes).toBe(before + 270);
    expect(book.character.memorised).toEqual(["c-bless", "c-cure-light-wounds"]);
    expect(camp.message.some((l) => l === "BRENNA HAS MEMORIZED CURE LIGHT WOUNDS")).toBe(true);
    expect(camp.showing).toBe("magic");
  });

  it("holds no more spells than the character has room for, and drops a choice that is cancelled", () => {
    const { game } = encamp();
    // EMRYS the magic-user holds one first-level spell.
    keys(game, "down", "down", "down", "down", "M", "M");
    const book = game.top as SpellBook;
    expect(book.character.name).toBe("EMRYS");
    keys(game, "M", "enter", "enter", "down", "enter");
    expect(book.chosen).toEqual(["m-detect-magic"]);
    keys(game, "escape", "E", "E", "C");
    expect(book.showing).toBe("book");
    expect(book.chosen).toEqual([]);
    game.key("E");
    expect(game.top?.name).toBe("camp");
    expect(book.character.learning).toBeUndefined();
  });

  it("rests while time passes on screen, and stops when asked", () => {
    const { game, explore, camp } = encamp();
    game.key("R");
    // Nothing to memorise: the time starts at nothing and has to be asked for.
    expect(camp.restTime).toBe(0);
    game.key("pageup");
    expect(camp.restTime).toBe(60);
    game.key("R");
    game.update(100);
    expect(explore.clock.minutes).toBe(60);
    expect(camp.showing).toBe("camp");
    keys(game, "R", "home", "R");
    game.update(10);
    game.key("space");
    expect(camp.commandLine).toBe("STOP RESTING? YES NO");
    game.key("Y");
    expect(camp.showing).toBe("camp");
    expect(explore.clock.minutes).toBeLessThan(60 + 24 * 60);
  });

  it("breaks camp when the rest is rudely interrupted, and what disturbed it is fought", () => {
    const game = new Game();
    let disturbed = 0;
    const party = demoParty();
    const explore = new Explore(game, { rng: new Rng(3), party });
    game.push(explore);
    const camp = new Camp(game, {
      party,
      clock: explore.clock,
      rng: new Rng(1),
      settings: explore.settings,
      rest: { quietMinutes: 30, interruptChance: 100 },
      onInterrupted: () => disturbed++,
    });
    game.push(camp);
    // Without a place to save, SAVE is not offered.
    expect(camp.commandLine).toBe("ENCAMP: VIEW MAGIC REST ALTER EXIT");
    keys(game, "R", "pageup", "pageup", "R");
    camp.finishRest();
    expect(camp.message).toEqual(["THE PARTY IS RUDELY INTERRUPTED!"]);
    expect(explore.clock.minutes).toBe(35);
    game.draw();
    game.key("enter");
    expect(game.top).toBe(explore);
    expect(disturbed).toBe(1);
  });

  it("casts a spell from memory on a member of the party", () => {
    const party = demoParty();
    party[1]!.memorised = ["c-cure-light-wounds", "c-bless"];
    party[0]!.hp = 2;
    const { game, camp } = encamp({ party });
    keys(game, "down", "M", "C");
    const list = game.top as Picker;
    expect(list.items.map((i) => i.label)).toEqual(["CURE LIGHT WOUNDS", "BLESS"]);
    game.key("C");
    expect(game.top).toBe(camp);
    expect(camp.commandLine).toBe("CAST SPELL ON WHOM?");
    game.draw();
    game.key("enter");
    expect(party[0]!.hp).toBeGreaterThan(2);
    expect(camp.message).toEqual(["BRENNA CASTS CURE LIGHT WOUNDS"]);
    expect(party[1]!.memorised).toEqual(["c-bless"]);
    // A spell for everyone asks nothing.
    keys(game, "C", "C");
    expect(camp.message).toEqual(["BRENNA CASTS BLESS"]);
    expect(party.every((ch) => effectNames(ch).includes("BLESS"))).toBe(true);
    // DISPLAY shows what is at work on a character.
    keys(game, "D");
    expect(camp.commandLine).toBe("DISPLAY SPELLS ON WHOM?");
    game.key("enter");
    const page = game.top as TextScreen;
    expect(page.lines).toEqual(["ALDRIC IS AFFECTED BY:", "", "  BLESS"]);
    game.draw();
    game.key("space");
    expect(game.top).toBe(camp);
  });

  it("casts from the adventure menu too", () => {
    const party = demoParty();
    party[1]!.memorised = ["c-cure-light-wounds"];
    party[2]!.hp = 1;
    const game = new Game();
    const explore = new Explore(game, { rng: new Rng(3), party });
    game.push(explore);
    for (let i = 0; i < 10; i++) game.key("space");
    keys(game, "down", "C", "C", "down", "down", "enter");
    expect(party[2]!.hp).toBeGreaterThan(1);
    expect(explore.message.join(" ")).toBe("BRENNA CASTS CURE LIGHT WOUNDS");
  });

  it("changes the marching order one position at a time", () => {
    const { game, explore, camp } = encamp();
    keys(game, "A", "O");
    expect(camp.commandLine).toBe("WHO TAKES POSITION #1?");
    game.draw();
    keys(game, "down", "down", "enter");
    expect(camp.commandLine).toBe("WHO TAKES POSITION #2?");
    // The same character again is not taken.
    keys(game, "down", "down", "enter");
    expect(camp.commandLine).toBe("WHO TAKES POSITION #2?");
    for (const row of [0, 1, 3, 4, 5]) {
      for (let i = 0; i < row; i++) game.key("down");
      game.key("enter");
    }
    expect(explore.party.map((ch) => ch.name)).toEqual(["CORWIN", "ALDRIC", "BRENNA", "DESSA", "EMRYS", "FAYE"]);
    expect(camp.commandLine).toBe("ALTER: ORDER DROP SPEED ICON PICS EXIT");
  });

  it("drops a character after asking, sets the speed and switches the pictures", () => {
    const { game, explore, camp } = encamp();
    keys(game, "A", "D");
    expect(camp.commandLine).toBe("DROP WHICH CHARACTER?");
    keys(game, "down", "enter");
    expect(camp.commandLine).toBe("DROP BRENNA: YES NO");
    game.key("Y");
    expect(explore.party.map((ch) => ch.name)).not.toContain("BRENNA");
    game.key("S");
    expect(camp.commandLine).toBe("GAMESPEED (2) : SLOWER FASTER EXIT");
    keys(game, "S", "E");
    expect(explore.settings.speed).toBe(3);
    game.key("P");
    expect(camp.commandLine).toBe("PICS: CHARACTERS ON MONSTERS ON EXIT");
    game.key("M");
    expect(camp.commandLine).toBe("PICS: CHARACTERS ON MONSTERS OFF EXIT");
    expect(explore.settings.picsMonsters).toBe(false);
  });

  it("saves the game to a lettered slot", () => {
    const { game, camp, saves } = encamp();
    game.key("S");
    expect(camp.commandLine).toBe("SAVE GAME EXIT");
    game.key("S");
    expect(camp.commandLine).toBe("SAVE GAME: A B C D E F G H I J EXIT");
    game.key("B");
    expect(camp.message).toEqual(["GAME SAVED IN SLOT B"]);
    expect(saves.load("B")?.party).toHaveLength(6);
    expect(saves.load("A")).toBeUndefined();
  });
});

describe("loading a game", () => {
  it("lists the ten slots on the title screen and goes on with the one picked", () => {
    const session = new Session({ rng: new Rng(5) });
    const saved = new Explore(new Game(), { rng: new Rng(2) }).toSave();
    saved.minutes = 1500;
    saved.party = saved.party.slice(0, 2);
    session.saves.save("D", saved);
    const game = new Game();
    game.push(new TitleState(game, session));
    keys(game, "L");
    const list = game.top as Picker;
    expect(list.items).toHaveLength(10);
    expect(list.items[0]!.label).toBe("A  (EMPTY)");
    expect(list.items[3]!.label).toBe("D  ALDRIC +1  DAY 2 1:00");
    // An empty slot loads nothing.
    game.key("L");
    expect(game.top).toBe(list);
    keys(game, "down", "down", "down", "L");
    const explore = game.top as Explore;
    expect(explore).toBeInstanceOf(Explore);
    expect(explore.party.map((ch) => ch.name)).toEqual(["ALDRIC", "BRENNA"]);
    expect(explore.clock.toString()).toBe("1:00");
  });
});
