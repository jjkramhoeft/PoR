import type { Game, GameState, Pointer } from "../core/game";
import { drawFrame, hLine } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { Character } from "../rules/character";
import { freeSlots } from "../rules/rest";
import { SPELLS, type SpellDef, type SpellId, knownSpells } from "../rules/spells";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";

const ORDINALS = ["1ST", "2ND", "3RD"];
const TITLE_ROW = 1;
const FIRST_ROW = 3;
/** The question about the choice stands in a window under the list. [C64] `camp-spells-confirm.png` */
const QUESTION_ROW = 17;

type Row = { header: string } | { spell: SpellDef } | { exit: true };

/** Spells as the book lists them: a header for each level, the spells under it. */
function listing(spells: readonly SpellDef[], bothClasses: boolean): Row[] {
  const rows: Row[] = [];
  for (const cls of ["cleric", "magic-user"] as const) {
    for (const level of [1, 2, 3]) {
      const here = spells.filter((s) => s.cls === cls && s.level === level);
      if (here.length === 0) continue;
      const of = bothClasses ? (cls === "cleric" ? "CLERIC " : "MAGIC-USER ") : "";
      rows.push({ header: `${of}${ORDINALS[level - 1]} LEVEL` });
      for (const spell of here) rows.push({ spell });
    }
  }
  return rows;
}

type Mode = "book" | "pick" | "chosen" | "confirm";

/**
 * MEMORIZE: a character's book of spells and the choice of what to
 * memorise at the next rest, as the C64 shows it. [C64]
 * `camp-memorize.png`, `camp-memorize-pick.png`, `camp-chosen-spells.png`,
 * `camp-spells-confirm.png`
 *
 * The book lists every spell the character knows. `MEMORIZE` moves a
 * highlight over them; Return takes a spell if there is room for one more
 * of its level, and says nothing either way. Leaving shows the chosen
 * spells and asks for them to be confirmed. They come into memory while
 * the party rests.
 */
export class SpellBook implements GameState {
  readonly name = "spell-book";
  private mode: Mode = "book";
  private readonly rows: Row[];
  private index = 0;
  /** Everything waiting to be memorised: what was chosen before, and what is being added. */
  readonly chosen: SpellId[];
  private readonly bookBar: MenuBar;
  private readonly chosenBar: MenuBar;
  private readonly confirmBar: MenuBar;

  constructor(
    private readonly game: Game,
    readonly character: Character,
  ) {
    const known = knownSpells(character);
    const both = known.some((s) => s.cls === "cleric") && known.some((s) => s.cls === "magic-user");
    this.rows = [...listing(known, both), { exit: true }];
    this.chosen = [...(character.learning ?? [])];
    this.bookBar = new MenuBar([
      { label: "MEMORIZE", action: () => this.startPicking() },
      { label: "EXIT", action: () => this.leave() },
    ]);
    this.chosenBar = new MenuBar([{ label: "EXIT", action: () => (this.mode = "confirm") }]);
    this.confirmBar = new MenuBar(
      [
        { label: "OKAY", action: () => this.confirm() },
        {
          // CANCEL throws the new choice away and opens the book again. [Decision]
          label: "CANCEL",
          action: () => {
            this.chosen.splice(0, this.chosen.length, ...(this.character.learning ?? []));
            this.mode = "book";
          },
        },
      ],
      "CONFIRM:",
    );
  }

  /** What the screen is showing. */
  get showing(): Mode {
    return this.mode;
  }

  /** The command line as text, for tests. */
  get commandLine(): string {
    if (this.mode === "pick") return "PICK A SPELL TO MEMORIZE";
    const bar = this.bar()!;
    return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
  }

  /** The row the highlight is on while picking: a spell's name or `EXIT`. */
  get highlighted(): string {
    const row = this.rows[this.index]!;
    return "spell" in row ? row.spell.name : "EXIT";
  }

  private bar(): MenuBar | undefined {
    if (this.mode === "book") return this.bookBar;
    if (this.mode === "chosen") return this.chosenBar;
    if (this.mode === "confirm") return this.confirmBar;
    return undefined;
  }

  private selectable(i: number): boolean {
    const row = this.rows[i];
    return row !== undefined && !("header" in row);
  }

  private startPicking(): void {
    this.mode = "pick";
    this.index = this.rows.findIndex((_, i) => this.selectable(i));
  }

  private moveHighlight(delta: number): void {
    const n = this.rows.length;
    let i = this.index;
    for (let tries = 0; tries < n; tries++) {
      i = (i + delta + n) % n;
      if (this.selectable(i)) break;
    }
    this.index = i;
  }

  /** Take the highlighted spell if one more of its level fits. Nothing is said either way. [C64] */
  private take(): void {
    const row = this.rows[this.index]!;
    if ("exit" in row) {
      this.mode = "book";
      return;
    }
    if (!("spell" in row)) return;
    const free = freeSlots(this.character, row.spell.cls, this.chosen);
    if (free[row.spell.level - 1]! > 0) this.chosen.push(row.spell.id as SpellId);
  }

  private get changed(): boolean {
    return this.chosen.length !== (this.character.learning ?? []).length;
  }

  private leave(): void {
    if (this.changed) this.mode = "chosen";
    else this.game.pop();
  }

  private confirm(): void {
    this.character.learning = [...this.chosen];
    // A new choice starts its preparation afresh.
    delete this.character.studied;
    this.game.pop();
  }

  onKey(key: string): void {
    if (this.mode === "pick") {
      if (key === "up") this.moveHighlight(-1);
      else if (key === "down") this.moveHighlight(1);
      else if (key === "enter" || key === "space") this.take();
      else if (key === "escape") this.mode = "book";
      return;
    }
    if (key === "escape") {
      if (this.mode === "book") this.leave();
      else if (this.mode === "chosen") this.mode = "confirm";
      else this.confirmBar.hotkey("C");
      return;
    }
    this.bar()?.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.mode === "pick") {
      const at = p.row - FIRST_ROW;
      if (this.selectable(at)) {
        this.index = at;
        this.take();
      }
      return;
    }
    if (p.row === MENU_ROW) this.bar()?.click(p.col);
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    const asking = this.mode === "confirm";
    drawFrame(screen, asking ? [...FULLSCREEN.lines, hLine(0, 16, 40)] : FULLSCREEN.lines);
    const chosenList = this.mode === "chosen" || asking;
    const title = chosenList ? "CHOSEN SPELLS" : "BOOK OF SPELLS";
    screen.text(1, TITLE_ROW, `${this.character.name}'S ${title}`, C.Cyan);

    const both = this.rows.some((r) => "header" in r && r.header.startsWith("CLERIC"));
    const rows = chosenList ? listing(this.chosen.map((id) => SPELLS[id]), both) : this.rows;
    rows.forEach((row, i) => {
      // The EXIT row shows only while a spell is being picked. [C64]
      if ("exit" in row && this.mode !== "pick") return;
      const y = FIRST_ROW + i;
      if ("header" in row) screen.text(1, y, row.header, C.White);
      else {
        const label = "spell" in row ? row.spell.name : "EXIT";
        screen.text(3, y, label, this.mode === "pick" && i === this.index ? C.White : C.Green);
      }
    });

    if (asking) {
      screen.text(1, QUESTION_ROW, "ARE YOU SURE ABOUT", C.Green);
      screen.text(1, QUESTION_ROW + 1, "YOUR CHOICE OF SPELLS?", C.Green);
    }
    const bar = this.bar();
    if (bar) bar.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green });
    else {
      screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
      screen.text(0, MENU_ROW, "PICK A SPELL TO MEMORIZE", C.Green);
    }
  }
}
