import { drawPicture } from "../art/pictures";
import type { Game, GameState, Pointer } from "../core/game";
import { drawFrame, hLine } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { Character } from "../rules/character";
import {
  COIN_KINDS,
  COIN_NAMES,
  type CoinKind,
  type Coins,
  ITEMS,
  ITEM_SLOTS,
  type ItemId,
  coinCount,
  giveCoins,
  giveItem,
  purseOf,
  weightLeft,
} from "../rules/money";
import { EXPLORE, FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";
import { drawRoster, rosterRowAt } from "../ui/roster";
import { CharacterSheet } from "./sheet";

/** Rows of items on a page of the item list. [C64] `treasure-take-items.png` */
const PER_PAGE = 16;
const LIST_ROW = 3;

type Mode = "top" | "take" | "money" | "amount" | "items" | "which" | "pool" | "leave";

/**
 * The treasure screen after a fight, and at treasure an event turns up.
 * [C64] `combat-treasure.png`, `treasure-take-money.png`,
 * `treasure-take-amount.png`, `treasure-take-items.png`, `treasure-left.png`
 *
 * `VIEW TAKE POOL SHARE EXIT` under a picture of an open chest and the
 * roster. `TAKE` gives `TAKE: MONEY ITEMS EXIT`; money is taken by kind
 * and amount for the chosen character, items one at a time from a list.
 * `POOL` puts the party's own money on the heap and `SHARE` deals the
 * heap out. Leaving with something still there asks first.
 */
export class TreasureScreen implements GameState {
  readonly name = "treasure";
  private mode: Mode = "top";
  private member = 0;
  private index = 0;
  private page = 0;
  /** Digits typed for `TAKE HOW MUCH`. */
  private typed = "";

  private readonly topBar: MenuBar;
  private readonly takeBar: MenuBar;
  private readonly itemsBar: MenuBar;
  private readonly poolBar: MenuBar;
  private readonly leaveBar: MenuBar;

  constructor(
    private readonly game: Game,
    private readonly party: Character[],
    readonly coins: Coins,
    readonly items: ItemId[],
    private readonly onClose: () => void,
  ) {
    this.topBar = new MenuBar([
      { label: "VIEW", action: () => this.game.push(new CharacterSheet(this.game, this.selected)) },
      { label: "TAKE", visible: () => this.anythingLeft, action: () => this.setMode("take") },
      { label: "POOL", action: () => this.setMode("pool") },
      // SHARE goes once there is no money left to deal out. [C64]
      { label: "SHARE", visible: () => coinCount(this.coins) > 0, action: () => this.share() },
      { label: "EXIT", action: () => this.exit() },
    ]);
    this.takeBar = new MenuBar(
      [
        { label: "MONEY", visible: () => coinCount(this.coins) > 0, action: () => this.openList("money") },
        { label: "ITEMS", visible: () => this.items.length > 0, action: () => this.openList("items") },
        { label: "EXIT", action: () => this.setMode("top") },
      ],
      "TAKE:",
    );
    this.itemsBar = new MenuBar(
      [
        { label: "NEXT", visible: () => this.items.length > PER_PAGE, action: () => this.nextPage() },
        { label: "TAKE", action: () => this.openList("which") },
        { label: "EXIT", action: () => this.setMode("top") },
      ],
      "ITEMS:",
    );
    this.poolBar = new MenuBar(
      [
        { label: "YES", action: () => this.pool() },
        { label: "NO", action: () => this.setMode("top") },
      ],
      "POOL MONEY :",
    );
    this.leaveBar = new MenuBar([
      { label: "GO BACK", action: () => this.setMode("top") },
      { label: "LEAVE TREASURE", action: () => this.close() },
    ]);
  }

  // ------------------------------------------------------------ for tests

  get showing(): Mode {
    return this.mode;
  }

  get selected(): Character {
    return this.party[this.member]!;
  }

  get commandLine(): string {
    if (this.mode === "money") return "TAKE: MONEY ITEMS EXIT";
    if (this.mode === "amount") return `TAKE HOW MUCH ${COIN_NAMES[this.kinds[this.index]!]} ${this.typed || "0"}`;
    if (this.mode === "which") return "TAKE WHICH ITEM";
    const bar = this.bar()!;
    return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
  }

  /** The row the highlight is on in a list, as words. */
  get highlighted(): string {
    if (this.mode === "money" || this.mode === "amount") {
      const kind = this.kinds[this.index];
      return kind ? COIN_NAMES[kind] : "EXIT";
    }
    const id = this.pageItems[this.index];
    return id ? ITEMS[id].name : "EXIT";
  }

  // ------------------------------------------------------------------ flow

  private get anythingLeft(): boolean {
    return coinCount(this.coins) > 0 || this.items.length > 0;
  }

  /** The kinds of money on the heap. */
  private get kinds(): CoinKind[] {
    return COIN_KINDS.filter((k) => this.coins[k] > 0);
  }

  private get pageItems(): ItemId[] {
    return this.items.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE);
  }

  private setMode(mode: Mode): void {
    this.mode = mode;
  }

  private bar(): MenuBar | undefined {
    if (this.mode === "top") return this.topBar;
    if (this.mode === "take") return this.takeBar;
    if (this.mode === "items") return this.itemsBar;
    if (this.mode === "pool") return this.poolBar;
    if (this.mode === "leave") return this.leaveBar;
    return undefined;
  }

  private openList(mode: "money" | "items" | "which"): void {
    this.mode = mode;
    this.index = 0;
    if (mode === "items") this.page = 0;
  }

  private nextPage(): void {
    this.page = (this.page + 1) % Math.max(1, Math.ceil(this.items.length / PER_PAGE));
  }

  /** Take money of the highlighted kind: as much as asked for, is there and can be carried. A coin weighs one. [C64] */
  private takeMoney(): void {
    const kind = this.kinds[this.index];
    const ch = this.selected;
    if (kind) {
      const amount = Math.min(Number(this.typed || "0"), this.coins[kind], weightLeft(ch));
      if (amount > 0) {
        this.coins[kind] -= amount;
        giveCoins(ch, kind, amount);
      }
    }
    this.typed = "";
    this.mode = coinCount(this.coins) > 0 ? "money" : "top";
    this.index = Math.min(this.index, this.kinds.length);
  }

  /** Take the highlighted item, if the character has a free place for it and can bear its weight. */
  private takeItem(): void {
    const id = this.pageItems[this.index];
    if (!id) {
      this.mode = "items";
      return;
    }
    const ch = this.selected;
    if ((ch.items ?? []).length >= ITEM_SLOTS || ITEMS[id].weight > weightLeft(ch)) return;
    giveItem(ch, id);
    this.items.splice(this.page * PER_PAGE + this.index, 1);
    if (this.items.length === 0) this.mode = "top";
    else if (this.pageItems.length === 0) this.page = Math.max(0, this.page - 1);
    this.index = Math.min(this.index, this.pageItems.length);
  }

  /** POOL: everyone's money goes on the heap. [Manual] */
  private pool(): void {
    for (const ch of this.party) {
      const purse = purseOf(ch);
      for (const kind of COIN_KINDS) {
        this.coins[kind] += purse[kind];
        giveCoins(ch, kind, -purse[kind]);
      }
    }
    this.mode = "top";
  }

  /**
   * SHARE: the heap is dealt out evenly, kind by kind, among those in
   * the party who are alive; what does not divide goes to the first in
   * line, so nothing is left. [Manual]; the odd coins are a [Decision].
   */
  private share(): void {
    const takers = this.party.filter((ch) => ch.status !== "dead" && ch.status !== "gone");
    if (takers.length === 0) return;
    for (const kind of COIN_KINDS) {
      const each = Math.floor(this.coins[kind] / takers.length);
      let odd = this.coins[kind] - each * takers.length;
      for (const ch of takers) {
        const amount = each + (odd > 0 ? 1 : 0);
        if (odd > 0) odd--;
        if (amount > 0) giveCoins(ch, kind, amount);
      }
      this.coins[kind] = 0;
    }
    this.topBar.select(this.topBar.items[0]!);
  }

  private exit(): void {
    if (this.anythingLeft) this.mode = "leave";
    else this.close();
  }

  private close(): void {
    this.game.pop();
    this.onClose();
  }

  // ----------------------------------------------------------------- input

  onKey(key: string): void {
    switch (this.mode) {
      case "money": {
        const rows = this.kinds.length + 1;
        if (key === "up") this.index = (this.index + rows - 1) % rows;
        else if (key === "down") this.index = (this.index + 1) % rows;
        else if (key === "escape") this.mode = "top";
        else if (key === "enter" || key === "space") {
          // EXIT goes back to the first menu. [C64]
          if (this.index >= this.kinds.length) this.mode = "top";
          else {
            this.typed = "";
            this.mode = "amount";
          }
        }
        return;
      }
      case "amount":
        if (/^[0-9]$/.test(key) && this.typed.length < 6) this.typed += key;
        else if (key === "backspace") this.typed = this.typed.slice(0, -1);
        else if (key === "enter") this.takeMoney();
        else if (key === "escape") {
          this.typed = "";
          this.mode = "money";
        }
        return;
      case "which": {
        const rows = this.pageItems.length + 1;
        if (key === "up") this.index = (this.index + rows - 1) % rows;
        else if (key === "down") this.index = (this.index + 1) % rows;
        else if (key === "escape") this.mode = "items";
        else if (key === "enter" || key === "space") this.takeItem();
        return;
      }
      default:
        if (key === "escape") {
          if (this.mode === "top") this.exit();
          else this.mode = "top";
        } else if (this.mode === "top" && key === "up") this.member = (this.member + this.party.length - 1) % this.party.length;
        else if (this.mode === "top" && key === "down") this.member = (this.member + 1) % this.party.length;
        else this.bar()?.handleKey(key);
    }
  }

  onPointer(p: Pointer): void {
    if (this.mode === "money" || this.mode === "which") {
      const rows = (this.mode === "money" ? this.kinds.length : this.pageItems.length) + 1;
      const row = p.row - LIST_ROW;
      if (row >= 0 && row < rows) {
        this.index = row;
        this.onKey("enter");
      }
      return;
    }
    if (p.row === MENU_ROW) {
      this.bar()?.click(p.col);
      return;
    }
    const row = rosterRowAt(p.x, p.y);
    if (this.mode === "top" && row !== undefined && row < this.party.length) this.member = row;
  }

  // --------------------------------------------------------------- drawing

  draw(screen: Screen): void {
    if (this.mode === "money" || this.mode === "amount") this.drawMoney(screen);
    else if (this.mode === "items" || this.mode === "which") this.drawItems(screen);
    else this.drawTop(screen);
  }

  private commandText(screen: Screen, words: string, colour = C.Green): void {
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, words, colour);
  }

  private drawTop(screen: Screen): void {
    screen.clear(EXPLORE.background);
    drawFrame(screen, EXPLORE.lines);
    drawPicture(screen, EXPLORE.picture, "chest");
    drawRoster(screen, this.party, this.member);
    if (this.mode === "leave") screen.text(EXPLORE.text.col, EXPLORE.text.row + 1, "THERE IS STILL TREASURE LEFT", C.Green);
    this.bar()?.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green });
  }

  private drawMoney(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, [...FULLSCREEN.lines, hLine(0, 20, 40)]);
    screen.text(1, 1, "TREASURE AVAILABLE", C.Green);
    const kinds = this.kinds;
    kinds.forEach((kind, i) => {
      const colour = i === this.index ? C.White : C.Green;
      screen.text(2, LIST_ROW + i, COIN_NAMES[kind], colour);
      screen.text(11, LIST_ROW + i, String(this.coins[kind]), C.Green);
    });
    screen.text(2, LIST_ROW + kinds.length, "EXIT", this.index >= kinds.length ? C.White : C.Green);
    screen.text(1, LIST_ROW + kinds.length + 2, `WEIGHT LEFT YOU CAN CARRY :${weightLeft(this.selected)}`, C.Green);
    this.commandText(screen, this.commandLine);
  }

  private drawItems(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    const picking = this.mode === "which";
    const items = this.pageItems;
    items.forEach((id, i) => {
      screen.text(2, LIST_ROW + i, ITEMS[id].name, picking && i === this.index ? C.White : C.Green);
    });
    screen.text(2, LIST_ROW + items.length, "EXIT", picking && this.index >= items.length ? C.White : C.Green);
    if (picking) this.commandText(screen, "TAKE WHICH ITEM");
    else this.itemsBar.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green });
  }
}
