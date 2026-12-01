import { describe, expect, it } from "vitest";
import { Game } from "../core/game";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import { C } from "../gfx/palette";
import { MemoryStore } from "../party/roster";
import { Session } from "../party/session";
import { CreateCharacter } from "./create";
import { Explore } from "./explore";
import { IconEditor } from "./iconEditor";
import { PartyMenu } from "./partyMenu";
import { CharacterSheet } from "./sheet";
import { TitleState } from "./title";

function start(seed = 7, store = new MemoryStore()): { game: Game; session: Session } {
  const game = new Game();
  const session = new Session({ store, rng: new Rng(seed) });
  game.push(new TitleState(game, session));
  game.key("P");
  return { game, session };
}

function keys(game: Game, ...list: string[]): void {
  for (const key of list) game.key(key);
}

/** Roll up a human of the given class (menu index) from the party menu, through both editors. */
function rollUp(game: Game, name: string, classIndex = 1): void {
  keys(game, "C", "down", "down", "down", "down", "down", "enter"); // HUMAN
  keys(game, "enter", "K"); // MALE, KEEP the roll
  for (let i = 0; i < classIndex; i++) game.key("down");
  keys(game, "enter", "enter"); // class, first alignment
  keys(game, ...name.split(""), "enter", "Y"); // name, SAVE? YES
  keys(game, "K", "E", "escape"); // KEEP the portrait, EXIT the icon editor, leave PICK RACE
}

/** A session whose party menu already has the ready-made six saved and in the party. */
function withParty(): { game: Game; session: Session } {
  const made = start();
  for (const ch of demoParty()) {
    made.session.roster.keep(ch);
    made.session.roster.add(ch);
  }
  return made;
}

describe("creating a character", () => {
  it("goes through race, gender, roll, class, alignment and name, then asks to save", () => {
    const { game, session } = start();
    game.key("C");
    const create = game.top as CreateCharacter;
    expect(create.current).toBe("race");
    keys(game, "down", "enter"); // ELF
    expect(create.current).toBe("gender");
    keys(game, "down", "enter"); // FEMALE
    expect(create.current).toBe("roll");
    const first = { ...create.rolled! };
    let changed = false;
    for (let i = 0; i < 5 && !changed; i++) {
      game.key("R");
      changed = JSON.stringify(create.rolled) !== JSON.stringify(first);
    }
    expect(changed).toBe(true);
    expect(create.current).toBe("roll");
    game.key("K");
    expect(create.current).toBe("class");
    keys(game, "up", "enter"); // last of the elf's seven: MAGIC-USER/THIEF
    expect(create.current).toBe("alignment");
    game.key("enter");
    expect(create.current).toBe("name");
    keys(game, "S", "I", "L", "enter");
    expect(create.current).toBe("save");
    game.draw();
    game.key("enter"); // YES
    expect(game.top?.name).toBe("portrait-editor");
    const [ch] = session.roster.saved;
    expect(ch).toMatchObject({ name: "SIL", race: "elf", gender: "female", classes: ["magic-user", "thief"], age: 176 });
    expect(ch!.alignment).toBe("lawful neutral");
    expect(ch!.abilities).toEqual(create.rolled);
  });

  it("steps the portrait and edits the icon before returning to PICK RACE", () => {
    const { game, session } = start();
    keys(game, "C", "enter", "enter", "K", "enter", "enter", "D", "U", "R", "enter", "Y"); // a dwarf fighter
    const ch = session.roster.saved[0]!;
    const { head, body } = ch.portrait;
    game.draw();
    const before = game.screen.pixels.slice();
    keys(game, "H", "enter", "B");
    expect(ch.portrait.head).toBe(head + 2);
    expect(ch.portrait.body).toBe(body + 1);
    game.draw();
    expect(game.screen.pixels).not.toEqual(before);
    game.key("K");
    expect(game.top?.name).toBe("icon-editor");
    const editor = game.top as IconEditor;
    game.draw();
    expect(game.screen.pget(100, 150)).toBe(C.DarkGrey);

    const old = { ...ch.icon, colours: { ...ch.icon.colours } };
    keys(game, "P", "W", "right", "right", "enter"); // two weapons on, accepted
    expect(editor.icon.weapon).toBe((old.weapon + 2) % 18);
    keys(game, "H", "left", "space"); // a head tried and aborted
    expect(editor.icon.head).toBe(old.head);
    keys(game, "E", "C", "B", "right", "enter", "E"); // next body colour
    expect(editor.icon.colours.body).not.toBe(old.colours.body);
    expect(old.size).toBe("small");
    keys(game, "S", "L", "E"); // SIZE offers LARGE to a small figure
    expect(editor.icon.size).toBe("large");
    expect(ch.icon).toEqual(old); // nothing is saved before EXIT
    game.key("E");
    expect(ch.icon).toEqual(editor.icon);
    expect(game.top?.name).toBe("create");
    expect((game.top as CreateCharacter).current).toBe("race");
  });

  it("throws the character away on NO and steps back on Escape", () => {
    const { game, session } = start();
    keys(game, "C", "enter", "enter", "K", "enter", "enter", "X", "enter");
    const create = game.top as CreateCharacter;
    expect(create.current).toBe("save");
    game.key("N");
    expect(create.current).toBe("race");
    expect(session.roster.saved).toHaveLength(0);
    keys(game, "enter", "enter");
    expect(create.current).toBe("roll");
    game.key("escape");
    expect(create.current).toBe("gender");
    keys(game, "escape", "escape");
    expect(game.top?.name).toBe("party");
  });

  it("takes names of up to 15 characters and refuses one already used", () => {
    const { game, session } = start();
    rollUp(game, "BOB");
    keys(game, "C", "enter", "enter", "K", "enter", "enter");
    const create = game.top as CreateCharacter;
    keys(game, "enter"); // an empty name is not accepted
    expect(create.current).toBe("name");
    keys(game, "B", "O", "B", "enter");
    expect(create.current).toBe("name");
    keys(game, "backspace", "backspace", "backspace", "space", ..."ABCDEFGHIJKLMNOPQRS".split(""), "enter", "Y");
    expect(session.roster.saved.map((ch) => ch.name)).toEqual(["BOB", "ABCDEFGHIJKLMNO"]);
  });
});

describe("the party menu", () => {
  it("offers only what an empty party can do", () => {
    const { game } = start();
    const menu = game.top as PartyMenu;
    keys(game, "V", "B", "D");
    expect(menu.mode).toBe("menu");
    expect(game.top?.name).toBe("party");
    game.key("A");
    expect(menu.mode).toBe("menu");
    expect(menu.message).toContain("CREATE ONE FIRST");
    game.key("L");
    expect(menu.message).toContain("LATER MILESTONE");
  });

  it("keeps a new character out of the party until it is added", () => {
    const { game, session } = start();
    rollUp(game, "ANN", 0);
    rollUp(game, "BEN", 1);
    rollUp(game, "CY", 3);
    expect(game.top?.name).toBe("party");
    const menu = game.top as PartyMenu;
    expect(session.roster.saved).toHaveLength(3);
    expect(session.roster.party).toHaveLength(0);
    expect(new Set(session.roster.saved.map((ch) => ch.portrait.head)).size).toBe(3);

    game.key("A");
    expect(menu.mode).toBe("add");
    game.draw();
    keys(game, "enter", "down", "down", "enter", "enter", "enter"); // mark ANN; mark, unmark, mark CY
    keys(game, "down", "enter"); // EXIT
    expect(menu.mode).toBe("menu");
    expect(session.roster.party.map((ch) => ch.name)).toEqual(["ANN", "CY"]);
    keys(game, "A", "escape"); // leaving with Escape adds nobody
    expect(session.roster.party).toHaveLength(2);
  });

  it("views and modifies a picked character", () => {
    const { game, session } = withParty();
    const menu = game.top as PartyMenu;
    keys(game, "V", "down", "enter");
    expect(game.top?.name).toBe("sheet");
    expect((game.top as CharacterSheet).character.name).toBe("BRENNA");
    game.draw();
    game.key("E");
    expect(menu.mode).toBe("pick");
    keys(game, "up", "up", "enter"); // wraps to EXIT
    expect(menu.mode).toBe("menu");

    const corwin = session.roster.party[2]!; // elf: dexterity up to 19, intelligence 8 at least
    corwin.abilities.dex = 18;
    corwin.abilities.int = 9;
    keys(game, "M", "down", "down", "enter");
    expect(game.top?.name).toBe("modify");
    keys(game, "down", "left", "left", "left"); // INT stops at the elf's minimum
    keys(game, "down", "down", "right", "right", "right"); // DEX stops at 19
    game.draw();
    game.key("enter");
    expect(corwin.abilities).toMatchObject({ int: 8, dex: 19 });
    expect(game.top?.name).toBe("party");
  });

  it("removes without erasing, and asks before it drops", () => {
    const store = new MemoryStore();
    const { game, session } = start(7, store);
    for (const ch of demoParty()) {
      session.roster.keep(ch);
      session.roster.add(ch);
    }
    const menu = game.top as PartyMenu;
    keys(game, "R", "enter"); // remove ALDRIC
    expect(session.roster.party).toHaveLength(5);
    expect(session.roster.saved).toHaveLength(6);
    expect(menu.mode).toBe("menu");

    keys(game, "D", "enter");
    expect(menu.mode).toBe("confirm");
    game.draw();
    game.key("enter"); // NO is the default
    expect(session.roster.saved).toHaveLength(6);
    keys(game, "D", "enter", "Y");
    expect(session.roster.party.map((ch) => ch.name)).not.toContain("BRENNA");
    expect(store.load().map((ch) => ch.name)).not.toContain("BRENNA");
    expect(store.load()).toHaveLength(5);
  });

  it("will not add to a full party", () => {
    const { game, session } = withParty();
    session.roster.keep({ ...demoParty()[0]!, name: "GRETA" });
    game.key("A");
    expect((game.top as PartyMenu).mode).toBe("menu");
    expect((game.top as PartyMenu).message).toContain("FULL");
  });

  it("sets off with the party, whose members the adventure menu then shows", () => {
    const { game, session } = start();
    rollUp(game, "MERA", 2); // a magic-user
    rollUp(game, "TOR", 1); // a fighter
    keys(game, "A", "enter", "down", "enter", "down", "enter", "B");
    expect(game.top?.name).toBe("explore");
    expect(game.top).toBeInstanceOf(Explore);
    for (let i = 0; i < 10; i++) game.key("space");
    game.key("C"); // the magic-user leads, so CAST is on the menu; with nothing in memory it does nothing
    expect(game.top?.name).toBe("explore");
    keys(game, "down", "V");
    expect((game.top as CharacterSheet).character).toBe(session.roster.party[1]);
    keys(game, "escape", "escape");
    expect(game.top?.name).toBe("party");
  });

  it("answers clicks on its menu and lists", () => {
    const { game, session } = withParty();
    const click = (col: number, row: number) => game.pointer({ x: col * 8, y: row * 8, col, row });
    click(4, 16); // VIEW CHARACTER, fourth line of the menu
    expect((game.top as PartyMenu).mode).toBe("pick");
    click(3, 6); // third character
    expect((game.top as CharacterSheet).character).toBe(session.roster.party[2]);
    click(7, 24); // EXIT on the command line
    click(2, 10); // EXIT under the six names
    expect((game.top as PartyMenu).mode).toBe("menu");
  });
});
