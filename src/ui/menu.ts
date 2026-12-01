import { C } from "../gfx/palette";
import { COLS, type Screen } from "../gfx/screen";
import { MENU_ROW } from "./layout";

export interface MenuItem {
  label: string;
  /** Key that picks the item directly. Defaults to the label's first character. */
  hotkey?: string;
  /** Items a character cannot use are hidden, not greyed out. */
  visible?: () => boolean;
  action: () => void;
}

function hotkeyOf(item: MenuItem): string {
  return (item.hotkey ?? item.label[0] ?? "").toUpperCase();
}

export interface MenuColours {
  prompt: number;
  item: number;
  hotkey: number;
  selected: number;
  /** Colour behind the row; black unless the screen has its own, as combat does. */
  background?: number;
}

export const MENU_COLOURS: MenuColours = {
  prompt: C.Purple,
  item: C.Green,
  hotkey: C.LightGreen,
  selected: C.White,
};

/** Shared selection logic of the horizontal and vertical menus. */
abstract class Menu {
  private selectedItem: MenuItem | undefined;

  constructor(readonly items: readonly MenuItem[]) {}

  /** The items that can be picked right now. */
  get visible(): MenuItem[] {
    return this.items.filter((i) => i.visible?.() ?? true);
  }

  /** The highlighted item. Falls back to the first visible one if the previous choice is hidden. */
  get selected(): MenuItem | undefined {
    const visible = this.visible;
    if (this.selectedItem && visible.includes(this.selectedItem)) return this.selectedItem;
    return visible[0];
  }

  select(item: MenuItem): void {
    this.selectedItem = item;
  }

  /** Move the highlight by `delta` items, wrapping at the ends. */
  step(delta: number): void {
    const visible = this.visible;
    if (visible.length === 0) return;
    const at = Math.max(0, visible.indexOf(this.selected!));
    this.selectedItem = visible[(at + delta + visible.length) % visible.length];
  }

  /** Run the highlighted item. */
  activate(): boolean {
    const item = this.selected;
    if (!item) return false;
    item.action();
    return true;
  }

  /** Highlight and run the first visible item with this hotkey. */
  hotkey(key: string): boolean {
    if (key.length !== 1) return false;
    const item = this.visible.find((i) => hotkeyOf(i) === key.toUpperCase());
    if (!item) return false;
    this.selectedItem = item;
    item.action();
    return true;
  }

  protected abstract readonly prevKey: string;
  protected abstract readonly nextKey: string;

  /** Returns true if the key was used. */
  handleKey(key: string): boolean {
    if (key === this.prevKey) {
      this.step(-1);
      return true;
    }
    if (key === this.nextKey) {
      this.step(1);
      return true;
    }
    if (key === "enter") return this.activate();
    return this.hotkey(key);
  }
}

/**
 * The command line: a prompt label and a row of words. Left/Right move the
 * highlight, Return picks it, and a word's first letter picks it directly.
 */
export class MenuBar extends Menu {
  protected readonly prevKey = "left";
  protected readonly nextKey = "right";

  constructor(
    items: readonly MenuItem[],
    /** A label before the words, such as `VIEW:`. It can change while the menu is up. */
    public prompt = "",
  ) {
    super(items);
  }

  /** Where each visible item sits on the row. */
  layout(): { item: MenuItem; col: number }[] {
    let col = this.prompt ? this.prompt.length + 1 : 0;
    return this.visible.map((item) => {
      const placed = { item, col };
      col += item.label.length + 1;
      return placed;
    });
  }

  itemAt(col: number): MenuItem | undefined {
    return this.layout().find((p) => col >= p.col && col < p.col + p.item.label.length)?.item;
  }

  /** Pick the item under a click. Returns true if one was hit. */
  click(col: number): boolean {
    const item = this.itemAt(col);
    if (!item) return false;
    this.select(item);
    item.action();
    return true;
  }

  draw(screen: Screen, row = MENU_ROW, colours: MenuColours = MENU_COLOURS): void {
    screen.fillRect(0, row * 8, COLS * 8, 8, colours.background ?? C.Black);
    if (this.prompt) screen.text(0, row, this.prompt, colours.prompt);
    const selected = this.selected;
    for (const { item, col } of this.layout()) {
      if (item === selected) {
        screen.text(col, row, item.label, colours.selected);
        continue;
      }
      screen.text(col, row, item.label, colours.item);
      const at = item.label.toUpperCase().indexOf(hotkeyOf(item));
      if (at >= 0) screen.text(col + at, row, item.label[at]!, colours.hotkey);
    }
  }
}

/** A vertical menu, one item per row. Up/Down move, Return picks. */
export class ListMenu extends Menu {
  protected readonly prevKey = "up";
  protected readonly nextKey = "down";

  itemAt(col: number, row: number, atCol: number, atRow: number): MenuItem | undefined {
    const item = this.visible[row - atRow];
    return item && col >= atCol && col < atCol + item.label.length ? item : undefined;
  }

  click(col: number, row: number, atCol: number, atRow: number): boolean {
    const item = this.itemAt(col, row, atCol, atRow);
    if (!item) return false;
    this.select(item);
    item.action();
    return true;
  }

  draw(screen: Screen, atCol: number, atRow: number, colours: MenuColours = MENU_COLOURS): void {
    const selected = this.selected;
    this.visible.forEach((item, i) => {
      screen.text(atCol, atRow + i, item.label, item === selected ? colours.selected : colours.item);
    });
  }
}
