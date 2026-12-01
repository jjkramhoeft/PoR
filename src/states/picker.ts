import type { Game, GameState, Pointer } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";

export interface PickItem {
  label: string;
  /** Shown right-aligned on the item's row: a price, a count. */
  note?: string;
  colour?: number;
}

export interface PickerOptions {
  /** First line, in cyan: whose list it is. */
  title: string;
  /** Second line, in white: what the list holds. */
  subtitle?: string;
  items: () => PickItem[];
  /** The command words that act on the highlighted item, such as `CAST` or `BUY`. */
  verbs: { label: string; action: (index: number) => void }[];
  /** Called when the list is left with EXIT or Escape; the picker pops itself first unless `stay` is set. */
  onExit?: () => void;
  /** Background colour; black unless the list is opened in a fight. */
  background?: number;
  /** Words shown where the list would be when it is empty. */
  empty?: string;
}

const FIRST_ROW = 4;
const PER_PAGE = 18;

/**
 * A full-screen list with a highlighted row and command words under it:
 * spells to cast or memorise, things to buy. Up and Down move the
 * highlight, a page at a time at the ends; the words act on the row.
 */
export class Picker implements GameState {
  readonly name = "picker";
  private index = 0;
  private readonly bar: MenuBar;

  constructor(
    private readonly game: Game,
    private readonly options: PickerOptions,
  ) {
    this.bar = new MenuBar([
      ...options.verbs.map((v) => ({
        label: v.label,
        visible: () => this.items.length > 0,
        action: () => v.action(this.index),
      })),
      { label: "NEXT", visible: () => this.items.length > PER_PAGE, action: () => this.move(PER_PAGE) },
      { label: "PREV", visible: () => this.items.length > PER_PAGE, action: () => this.move(-PER_PAGE) },
      { label: "EXIT", action: () => this.exit() },
    ]);
  }

  get items(): PickItem[] {
    return this.options.items();
  }

  /** The highlighted row. */
  get selected(): number {
    return Math.min(this.index, Math.max(0, this.items.length - 1));
  }

  /** The command line as text, for tests. */
  get commandLine(): string {
    return this.bar.visible.map((i) => i.label).join(" ");
  }

  private move(delta: number): void {
    const count = this.items.length;
    if (count === 0) return;
    this.index = Math.min(count - 1, Math.max(0, this.selected + delta));
  }

  private exit(): void {
    this.game.pop();
    this.options.onExit?.();
  }

  onKey(key: string): void {
    this.index = this.selected;
    if (key === "up") this.move(-1);
    else if (key === "down") this.move(1);
    else if (key === "pageup") this.move(-PER_PAGE);
    else if (key === "pagedown") this.move(PER_PAGE);
    else if (key === "escape") this.exit();
    else this.bar.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (p.row === MENU_ROW) {
      this.bar.click(p.col);
      return;
    }
    const top = Math.floor(this.selected / PER_PAGE) * PER_PAGE;
    const at = top + p.row - FIRST_ROW;
    if (p.row >= FIRST_ROW && at < this.items.length) {
      // A click on the highlighted row acts on it with the first word.
      if (at === this.selected) this.options.verbs[0]?.action(at);
      else this.index = at;
    }
  }

  draw(screen: Screen): void {
    const background = this.options.background ?? FULLSCREEN.background;
    screen.clear(background);
    drawFrame(screen, FULLSCREEN.lines);
    screen.text(1, 1, this.options.title, C.Cyan);
    if (this.options.subtitle) screen.text(1, 2, this.options.subtitle, C.White);
    const items = this.items;
    const selected = this.selected;
    const top = Math.floor(selected / PER_PAGE) * PER_PAGE;
    if (items.length === 0 && this.options.empty) screen.text(1, FIRST_ROW, this.options.empty, C.Green);
    items.slice(top, top + PER_PAGE).forEach((item, i) => {
      const colour = top + i === selected ? C.White : (item.colour ?? C.Green);
      screen.text(1, FIRST_ROW + i, item.label, colour);
      if (item.note) screen.text(39 - item.note.length, FIRST_ROW + i, item.note, colour);
    });
    this.bar.draw(screen, MENU_ROW, { ...MENU_COLOURS, background });
  }
}
