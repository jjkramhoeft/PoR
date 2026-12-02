import type { Game, GameState, Pointer } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { Character } from "../rules/character";
import {
  COIN_KINDS,
  COIN_NAMES,
  type CoinKind,
  ITEMS,
  ITEM_SLOTS,
  changeUp,
  giveCoins,
  itemLabel,
  purseOf,
  removeItem,
  sellPrice,
  stacks,
  syncGear,
  toggleReady,
  weightLeft,
} from "../rules/money";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";

const LIST_ROW = 3;

type Command = "READY" | "TRADE" | "DROP" | "HALVE" | "JOIN" | "SELL" | "ID";
type Mode = "bar" | "pick" | "whom" | "ask";

export interface ItemListOptions {
  /** The party, for `TRADE`. */
  party: readonly Character[];
  /** True in a shop, where things can be sold and identified. */
  shop?: boolean;
  /** Background colour; black unless opened in a fight. */
  background?: number;
  onChanged?: () => void;
}

/**
 * A character's things. [C64] `items-list.png`, `items-readied.png`
 *
 * The name, a header `EQUIPPED ITEM`, and a row for each thing with `YES`
 * or `NO` before its name. The command line is `READY TRADE DROP HALVE
 * JOIN SELL ID EXIT`, with `SELL` and `ID` in shops only. A command puts a
 * highlight on the list, with an `EXIT` row under it; Return applies the
 * command to the thing and the highlight stays for the next.
 */
export class ItemList implements GameState {
  readonly name = "items";
  private mode: Mode = "bar";
  private command: Command = "READY";
  private index = 0;
  private question: MenuBar | undefined;
  private readonly bar: MenuBar;

  constructor(
    private readonly game: Game,
    readonly character: Character,
    private readonly options: ItemListOptions,
  ) {
    const pick = (command: Command) => () => {
      this.command = command;
      this.index = 0;
      this.mode = "pick";
    };
    this.bar = new MenuBar([
      { label: "READY", action: pick("READY") },
      { label: "TRADE", visible: () => this.others.length > 0, action: pick("TRADE") },
      { label: "DROP", action: pick("DROP") },
      { label: "HALVE", action: pick("HALVE") },
      { label: "JOIN", action: pick("JOIN") },
      { label: "SELL", visible: () => options.shop === true, action: pick("SELL") },
      { label: "ID", visible: () => options.shop === true, action: pick("ID") },
      { label: "EXIT", action: () => this.game.pop() },
    ]);
  }

  private get pack() {
    return this.character.items ?? [];
  }

  /** The party members a thing can be handed to. */
  private get others(): Character[] {
    return this.options.party.filter((ch) => ch !== this.character);
  }

  get showing(): Mode {
    return this.mode;
  }

  /** The rows of the list as text: `YES QUARTER STAFF`. */
  get rows(): string[] {
    return this.pack.map((owned) => `${owned.readied ? "YES" : "NO "} ${itemLabel(owned)}`);
  }

  get commandLine(): string {
    if (this.mode === "whom") return "TRADE WITH WHOM?";
    const bar = this.mode === "ask" ? this.question! : this.bar;
    return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
  }

  private changed(): void {
    this.options.onChanged?.();
  }

  /** Apply the command in hand to the highlighted thing. */
  private apply(): void {
    const ch = this.character;
    const owned = this.pack[this.index];
    if (!owned) {
      this.mode = "bar";
      return;
    }
    switch (this.command) {
      case "READY":
        // A thing the character cannot use stays as it is, and nothing is said. [Decision]
        toggleReady(ch, this.index);
        break;
      case "DROP":
        removeItem(ch, this.index);
        break;
      case "HALVE": {
        // A pile of two or more becomes two piles, if there is a place for the second.
        const count = owned.count ?? 1;
        if (!stacks(owned.id) || count < 2 || this.pack.length >= ITEM_SLOTS) break;
        owned.count = Math.ceil(count / 2);
        this.pack.splice(this.index + 1, 0, { id: owned.id, count: Math.floor(count / 2) });
        syncGear(ch);
        break;
      }
      case "JOIN": {
        // Every pile of the same thing goes onto this one.
        if (!stacks(owned.id)) break;
        for (let i = this.pack.length - 1; i >= 0; i--) {
          const other = this.pack[i]!;
          if (i === this.index || other.id !== owned.id) continue;
          owned.count = (owned.count ?? 1) + (other.count ?? 1);
          this.pack.splice(i, 1);
          if (i < this.index) this.index--;
        }
        syncGear(ch);
        break;
      }
      case "TRADE":
        this.mode = "whom";
        this.whom = 0;
        return;
      case "SELL": {
        const price = sellPrice(owned);
        this.ask(`SELL FOR ${price} GOLD:`, () => {
          removeItem(ch, this.index);
          giveCoins(ch, "gold", price);
          changeUp(ch);
          this.afterChange();
        });
        return;
      }
      case "ID":
        // Nothing in the game needs identifying until magic items exist.
        break;
    }
    this.afterChange();
  }

  private afterChange(): void {
    this.changed();
    this.index = Math.min(this.index, this.pack.length);
    if (this.pack.length === 0) this.mode = "bar";
    else if (this.mode !== "bar") this.mode = "pick";
  }

  private whom = 0;

  /** Hand the highlighted thing to another party member. Nothing can be taken from a hireling on its feet. [FAQ 4.2] */
  private trade(): void {
    const to = this.others[this.whom];
    const owned = this.pack[this.index];
    this.mode = "pick";
    if (!to || !owned) return;
    if (this.character.npc && this.character.status === "okay") return;
    if ((to.items ?? []).length >= ITEM_SLOTS || ITEMS[owned.id].weight * (owned.count ?? 1) > weightLeft(to)) return;
    removeItem(this.character, this.index);
    to.items = [...(to.items ?? []), { id: owned.id, ...(owned.count ? { count: owned.count } : {}) }];
    this.afterChange();
  }

  private ask(prompt: string, yes: () => void): void {
    const done = (then: () => void) => () => {
      this.question = undefined;
      this.mode = "pick";
      then();
    };
    this.question = new MenuBar([{ label: "YES", action: done(yes) }, { label: "NO", action: done(() => {}) }], prompt);
    this.mode = "ask";
  }

  onKey(key: string): void {
    if (this.mode === "pick") {
      const rows = this.pack.length + 1;
      if (key === "up") this.index = (this.index + rows - 1) % rows;
      else if (key === "down") this.index = (this.index + 1) % rows;
      else if (key === "escape") this.mode = "bar";
      else if (key === "enter" || key === "space") this.apply();
      return;
    }
    if (this.mode === "whom") {
      const rows = this.others.length;
      if (key === "up") this.whom = (this.whom + rows - 1) % rows;
      else if (key === "down") this.whom = (this.whom + 1) % rows;
      else if (key === "escape") this.mode = "pick";
      else if (key === "enter" || key === "space") this.trade();
      return;
    }
    if (this.mode === "ask") {
      if (key === "escape") this.question?.hotkey("N");
      else this.question?.handleKey(key);
      return;
    }
    if (key === "escape") this.game.pop();
    else this.bar.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.mode === "pick" && p.row >= LIST_ROW && p.row <= LIST_ROW + this.pack.length) {
      this.index = p.row - LIST_ROW;
      this.apply();
    } else if (this.mode === "bar" && p.row === MENU_ROW) this.bar.click(p.col);
    else if (this.mode === "ask" && p.row === MENU_ROW) this.question?.click(p.col);
  }

  draw(screen: Screen): void {
    const background = this.options.background ?? FULLSCREEN.background;
    screen.clear(background);
    drawFrame(screen, FULLSCREEN.lines);
    screen.text(1, 1, this.character.name, C.Cyan);
    if (this.mode === "whom") {
      this.others.forEach((ch, i) => screen.text(2, LIST_ROW + i, ch.name, i === this.whom ? C.White : C.Cyan));
      screen.fillRect(0, MENU_ROW * 8, 320, 8, background);
      screen.text(0, MENU_ROW, "TRADE WITH WHOM?", C.Green);
      return;
    }
    screen.text(1, 2, "EQUIPPED ITEM", C.White);
    const picking = this.mode === "pick" || this.mode === "ask";
    this.pack.forEach((owned, i) => {
      const colour = picking && i === this.index ? C.White : C.Green;
      screen.text(2, LIST_ROW + i, owned.readied ? "YES" : "NO", colour);
      screen.text(6, LIST_ROW + i, itemLabel(owned), colour);
    });
    if (picking) screen.text(2, LIST_ROW + this.pack.length, "EXIT", this.index >= this.pack.length ? C.White : C.Green);
    const bar = this.mode === "ask" ? this.question! : this.bar;
    // While a thing is being picked the words stay up, with none of them lit. [C64]
    const colours = { ...MENU_COLOURS, prompt: C.Green, background, ...(this.mode === "pick" ? { selected: C.Green } : {}) };
    bar.draw(screen, MENU_ROW, colours);
  }
}

/**
 * Handing money to another character, or dropping it: `TRADE` and `DROP`
 * on the character sheet. The layout is the treasure screen's list of
 * money. [C64] for the two words on the sheet; the screens themselves have
 * not been seen. [Decision]
 */
export class MoneyScreen implements GameState {
  readonly name = "money";
  private index = 0;
  private typed = "";
  private mode: "whom" | "kind" | "amount";
  private to: Character | undefined;

  constructor(
    private readonly game: Game,
    readonly character: Character,
    private readonly others: readonly Character[],
    private readonly action: "TRADE" | "DROP",
    private readonly onChanged: () => void = () => {},
  ) {
    this.mode = action === "TRADE" ? "whom" : "kind";
  }

  private get kinds(): CoinKind[] {
    const purse = purseOf(this.character);
    return COIN_KINDS.filter((k) => purse[k] > 0);
  }

  get commandLine(): string {
    if (this.mode === "whom") return "TRADE WITH WHOM?";
    if (this.mode === "amount") return `${this.action} HOW MUCH ${COIN_NAMES[this.kinds[this.index]!]} ${this.typed || "0"}`;
    return `${this.action} WHICH MONEY?`;
  }

  private move(): void {
    const kind = this.kinds[this.index];
    if (kind) {
      const have = purseOf(this.character)[kind];
      let amount = Math.min(Number(this.typed || "0"), have);
      if (this.to) amount = Math.min(amount, weightLeft(this.to));
      if (amount > 0) {
        giveCoins(this.character, kind, -amount);
        if (this.to) giveCoins(this.to, kind, amount);
        this.onChanged();
      }
    }
    this.typed = "";
    this.mode = "kind";
    this.index = Math.min(this.index, this.kinds.length);
  }

  onKey(key: string): void {
    if (this.mode === "amount") {
      if (/^[0-9]$/.test(key) && this.typed.length < 6) this.typed += key;
      else if (key === "backspace") this.typed = this.typed.slice(0, -1);
      else if (key === "enter") this.move();
      else if (key === "escape") this.mode = "kind";
      return;
    }
    const rows = (this.mode === "whom" ? this.others.length : this.kinds.length) + 1;
    if (key === "up") this.index = (this.index + rows - 1) % rows;
    else if (key === "down") this.index = (this.index + 1) % rows;
    else if (key === "escape") this.game.pop();
    else if (key === "enter" || key === "space") {
      if (this.index >= rows - 1) this.game.pop();
      else if (this.mode === "whom") {
        this.to = this.others[this.index];
        this.index = 0;
        this.mode = "kind";
      } else {
        this.typed = "";
        this.mode = "amount";
      }
    }
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    screen.text(1, 1, this.character.name, C.Cyan);
    const rows =
      this.mode === "whom"
        ? this.others.map((ch) => ch.name)
        : this.kinds.map((k) => `${COIN_NAMES[k].padEnd(9)}${purseOf(this.character)[k]}`);
    [...rows, "EXIT"].forEach((label, i) => screen.text(2, LIST_ROW + i, label, i === this.index ? C.White : C.Green));
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, this.commandLine, C.Green);
  }
}
