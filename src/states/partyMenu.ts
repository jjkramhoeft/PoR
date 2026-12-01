import type { Game, GameState, Pointer } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { PARTY_MAX } from "../party/roster";
import type { Session } from "../party/session";
import { type Character, armourClass } from "../rules/character";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { ListMenu, MenuBar } from "../ui/menu";
import { CreateCharacter } from "./create";
import { Explore } from "./explore";
import { CharacterSheet, ModifyCharacter } from "./sheet";

/** Cells of the party list and the menu under it. [C64] */
const HEADER_ROW = 2;
const FIRST_ROW = 4;
const AC_END_COL = 34;
const HP_COL = 36;
const MENU_COL = 2;
const MENU_TOP = 13;
/** The list of saved characters on the ADD screen. */
const ADD_COL = 4;
const ADD_ROW = 2;
const ADD_ROWS = 16;
const NOTE_ROW = 22;

type Purpose = "view" | "modify" | "drop" | "remove";

const QUESTION: Readonly<Record<Purpose, string>> = {
  view: "VIEW WHICH CHARACTER?",
  modify: "CHANGE CHARACTER STATS FOR ?",
  drop: "DROP WHICH CHARACTER?",
  remove: "REMOVE WHICH CHARACTER?",
};

/** Draw the party list: a header and one line per character with armour class and hit points. */
export function drawPartyList(screen: Screen, party: readonly Character[], selected?: number): void {
  screen.text(1, HEADER_ROW, "NAME", C.White);
  screen.textRight(AC_END_COL, HEADER_ROW, "AC", C.White);
  screen.text(HP_COL, HEADER_ROW, "HP", C.White);
  party.forEach((ch, i) => {
    const row = FIRST_ROW + i;
    screen.text(1, row, ch.name, i === selected ? C.White : C.Cyan);
    screen.textRight(AC_END_COL, row, String(armourClass(ch)), C.Green);
    screen.text(HP_COL, row, String(ch.hp), ch.hp < ch.hpMax ? C.Yellow : C.Green);
  });
}

/**
 * The party menu: roll up characters, pick the party from the saved ones,
 * look at them and set off. A new character is saved but joins the party
 * only through ADD CHARACTER TO PARTY, as in the C64 game.
 */
export class PartyMenu implements GameState {
  readonly name = "party";
  private readonly menu: ListMenu;
  private note = "";
  /** Picking a party member for one of the menu's commands; the index runs one past the party for EXIT. */
  private picking: { purpose: Purpose; at: number } | undefined;
  /** The ADD screen: the saved characters on offer, the marked ones and the cursor (one past the list is EXIT). */
  private adding: { list: Character[]; marked: Set<Character>; at: number } | undefined;
  /** DROP asks before it erases a character. */
  private confirm: MenuBar | undefined;

  constructor(
    private readonly game: Game,
    private readonly session: Session,
  ) {
    const some = () => this.party.length > 0;
    const later = (what: string) => () => {
      this.note = `${what} COMES WITH A LATER MILESTONE`;
    };
    this.menu = new ListMenu([
      { label: "CREATE NEW CHARACTER", action: () => this.game.push(new CreateCharacter(this.game, this.session)) },
      { label: "DROP CHARACTER", visible: some, action: () => this.pick("drop") },
      { label: "MODIFY CHARACTER", visible: some, action: () => this.pick("modify") },
      { label: "VIEW CHARACTER", visible: some, action: () => this.pick("view") },
      { label: "ADD CHARACTER TO PARTY", action: () => this.startAdding() },
      { label: "REMOVE CHARACTER FROM PARTY", visible: some, action: () => this.pick("remove") },
      { label: "LOAD SAVED GAME", visible: () => !some(), action: later("LOADING A GAME") },
      { label: "SAVE CURRENT GAME", visible: some, action: later("SAVING A GAME") },
      {
        label: "BEGIN ADVENTURING",
        visible: some,
        action: () => this.game.push(new Explore(this.game, { party: this.party, rng: this.session.rng })),
      },
    ]);
  }

  private get party(): Character[] {
    return this.session.roster.party;
  }

  /** What the screen is doing, for tests. */
  get mode(): "menu" | "pick" | "add" | "confirm" {
    if (this.confirm) return "confirm";
    if (this.adding) return "add";
    return this.picking ? "pick" : "menu";
  }

  /** The line of advice at the foot of the screen. */
  get message(): string {
    return this.note;
  }

  private pick(purpose: Purpose): void {
    this.note = "";
    this.picking = { purpose, at: 0 };
  }

  private startAdding(): void {
    const { roster } = this.session;
    this.note = "";
    if (roster.partyFull) this.note = `THE PARTY IS FULL (${PARTY_MAX})`;
    else if (roster.waiting.length === 0) {
      this.note = roster.saved.length === 0 ? "NO CHARACTERS YET: CREATE ONE FIRST" : "EVERY SAVED CHARACTER IS IN THE PARTY";
    } else this.adding = { list: roster.waiting, marked: new Set(), at: 0 };
  }

  private picked(ch: Character): void {
    const { purpose } = this.picking!;
    const { roster } = this.session;
    if (purpose === "view") this.game.push(new CharacterSheet(this.game, ch));
    else if (purpose === "modify") this.game.push(new ModifyCharacter(this.game, ch, () => roster.persist()));
    else if (purpose === "remove") {
      roster.remove(ch);
      this.picking = undefined;
    } else {
      const done = () => {
        this.confirm = undefined;
        this.picking = undefined;
      };
      this.confirm = new MenuBar(
        [
          { label: "NO", action: done },
          {
            label: "YES",
            action: () => {
              roster.drop(ch);
              done();
            },
          },
        ],
        `ERASE ${ch.name} FOR GOOD?`,
      );
    }
  }

  private pickKey(key: string): void {
    const pick = this.picking!;
    const count = this.party.length + 1;
    if (key === "up") pick.at = (pick.at + count - 1) % count;
    else if (key === "down") pick.at = (pick.at + 1) % count;
    else if (key === "escape") this.picking = undefined;
    else if (key === "enter") {
      const ch = this.party[pick.at];
      if (ch) this.picked(ch);
      else this.picking = undefined;
    }
  }

  private addKey(key: string): void {
    const add = this.adding!;
    const count = add.list.length + 1;
    if (key === "up") add.at = (add.at + count - 1) % count;
    else if (key === "down") add.at = (add.at + 1) % count;
    else if (key === "escape") this.adding = undefined;
    else if (key === "enter") {
      const ch = add.list[add.at];
      if (!ch) {
        // EXIT: the marked characters join, in list order.
        for (const marked of add.list) if (add.marked.has(marked)) this.session.roster.add(marked);
        this.adding = undefined;
      } else if (add.marked.has(ch)) add.marked.delete(ch);
      else if (this.party.length + add.marked.size < PARTY_MAX) add.marked.add(ch);
      else this.note = `THE PARTY HOLDS ${PARTY_MAX}`;
    }
  }

  onKey(key: string): void {
    if (this.confirm) {
      if (key === "escape") this.confirm.hotkey("N");
      else this.confirm.handleKey(key);
      return;
    }
    this.note = "";
    if (this.adding) this.addKey(key);
    else if (this.picking) this.pickKey(key);
    else if (key === "escape") this.game.pop();
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.confirm) {
      if (p.row === MENU_ROW) this.confirm.click(p.col);
      return;
    }
    this.note = "";
    if (this.adding) {
      const index = this.addFirst() + p.row - ADD_ROW;
      if (p.row >= ADD_ROW && p.row < ADD_ROW + ADD_ROWS && index <= this.adding.list.length) {
        this.adding.at = index;
        this.addKey("enter");
      }
    } else if (this.picking) {
      const index = p.row - FIRST_ROW;
      if (index >= 0 && index <= this.party.length) {
        this.picking.at = index;
        this.pickKey("enter");
      }
    } else this.menu.click(p.col, p.row, MENU_COL, MENU_TOP);
  }

  /** First list entry shown on the ADD screen, so the cursor stays in view. */
  private addFirst(): number {
    return Math.max(0, this.adding!.at - ADD_ROWS + 1);
  }

  private line(screen: Screen, words: string): void {
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, words, C.Green);
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    if (this.adding) this.drawAdding(screen);
    else {
      drawPartyList(screen, this.party, this.picking?.at);
      if (this.picking) {
        const row = FIRST_ROW + this.party.length;
        screen.text(1, row, "EXIT", this.picking.at === this.party.length ? C.White : C.Cyan);
        this.line(screen, QUESTION[this.picking.purpose]);
      } else this.menu.draw(screen, MENU_COL, MENU_TOP);
    }
    if (this.note) screen.text(1, NOTE_ROW, this.note, C.Yellow);
    this.confirm?.draw(screen);
  }

  private drawAdding(screen: Screen): void {
    const add = this.adding!;
    const first = this.addFirst();
    const entries = [...add.list.map((ch) => ch.name), "EXIT"];
    entries.slice(first, first + ADD_ROWS).forEach((label, i) => {
      const index = first + i;
      const ch = add.list[index];
      if (ch && add.marked.has(ch)) screen.text(ADD_COL - 1, ADD_ROW + i, "*", C.White);
      screen.text(ADD_COL, ADD_ROW + i, label, index === add.at ? C.White : C.Green);
    });
    const shown = Math.min(entries.length, ADD_ROWS);
    screen.text(1, ADD_ROW + shown + 1, "ADD CHARACTER TO PARTY", C.Green);
    this.line(screen, "RETURN MARKS, EXIT ADDS THE MARKED");
  }
}
