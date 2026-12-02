import { drawPicture } from "../art/pictures";
import type { Game, GameState, Pointer } from "../core/game";
import type { Rng } from "../core/rng";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { Character } from "../rules/character";
import { rollDice, dice, type Dice } from "../rules/dice";
import {
  type Coins,
  ITEMS,
  ITEM_SLOTS,
  type ItemId,
  changeUp,
  coinCount,
  gemValue,
  giveCoins,
  giveItem,
  heapInGold,
  jewelryRange,
  noCoins,
  pay,
  payFromHeap,
  poolMoney,
  purseOf,
  shareMoney,
  stackLabel,
  wealthInGold,
  weightLeft,
} from "../rules/money";
import { removeEffect } from "../rules/campMagic";
import { restore } from "../rules/rest";
import { EXPLORE, FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";
import { drawRoster, rosterRowAt } from "../ui/roster";
import { wrapText } from "../ui/text";
import { Picker } from "./picker";
import { CharacterSheet } from "./sheet";
import { TreasureScreen } from "./treasure";

/** Rows of goods on a page. [C64] `shop-buy.png` */
const PER_PAGE = 16;
const LIST_ROW = 1;
const PRICE_COL = 33;

/** What a temple does for a price. [FAQ 8.5] */
export interface Cure {
  name: string;
  cost: number;
  heal?: Dice;
  /** A condition it takes away, by the kind of its effect. */
  removes?: string;
  raises?: boolean;
}

export const TEMPLE_CURES: readonly Cure[] = [
  { name: "CURE BLINDNESS", cost: 1000, removes: "blind" },
  { name: "CURE DISEASE", cost: 1000, removes: "diseased" },
  { name: "CURE LIGHT WOUNDS", cost: 100, heal: dice(1, 8) },
  { name: "CURE SERIOUS WOUNDS", cost: 350, heal: dice(2, 8, 1) },
  { name: "CURE CRITICAL WOUNDS", cost: 600, heal: dice(3, 8, 3) },
  { name: "NEUTRALIZE POISON", cost: 1000 },
  { name: "RAISE DEAD", cost: 5500, raises: true },
  { name: "REMOVE CURSE", cost: 3500, removes: "bestow-curse" },
  { name: "STONE TO FLESH", cost: 2000 },
];

export interface ShopOptions {
  party: Character[];
  rng: Rng;
  /** What is for sale; left out, the place is a temple and heals instead. */
  stock?: readonly ItemId[];
  picture?: string;
  onClose: () => void;
  onChanged?: () => void;
}

type Mode = "top" | "goods" | "which" | "ask";

/**
 * A shop or a temple. [C64] `shop-menu.png`, `shop-buy.png` for the arms
 * shop; the temple is the manual's.
 *
 * The exploration layout with the roster, and `BUY VIEW TAKE POOL SHARE
 * APPRAISE EXIT` (a temple has `HEAL` for `BUY`). `TAKE` and `SHARE` show
 * only while money is pooled. `BUY` opens the goods as a full-screen list,
 * sixteen to a page with the price at the right, and `ITEMS: NEXT
 * PREVIOUS BUY EXIT`; `BUY` there asks `BUY WHICH ITEM` and Return buys
 * the highlighted thing for the chosen character.
 */
export class Shop implements GameState {
  readonly name: string;
  private mode: Mode = "top";
  private member = 0;
  private page = 0;
  private index = 0;
  private lines: string[] = [];
  private question: MenuBar | undefined;
  /** Money the party has pooled here. */
  readonly pool: Coins = noCoins();
  private readonly topBar: MenuBar;
  private readonly goodsBar: MenuBar;

  constructor(
    private readonly game: Game,
    private readonly o: ShopOptions,
  ) {
    this.name = o.stock ? "shop" : "temple";
    const pooled = () => coinCount(this.pool) > 0;
    this.topBar = new MenuBar([
      o.stock ? { label: "BUY", action: () => this.openGoods() } : { label: "HEAL", action: () => this.heal() },
      {
        label: "VIEW",
        action: () =>
          this.game.push(new CharacterSheet(this.game, this.selected, { party: this.o.party, shop: true, onChanged: this.o.onChanged })),
      },
      {
        label: "TAKE",
        visible: pooled,
        action: () => this.game.push(new TreasureScreen(this.game, this.o.party, this.pool, [], () => {}, { moneyOnly: true, member: this.member })),
      },
      { label: "POOL", action: () => poolMoney(this.pool, this.o.party) },
      { label: "SHARE", visible: pooled, action: () => shareMoney(this.pool, this.o.party) },
      { label: "APPRAISE", action: () => this.appraise() },
      { label: "EXIT", action: () => this.exit() },
    ]);
    this.goodsBar = new MenuBar(
      [
        { label: "NEXT", visible: () => this.pages > 1, action: () => (this.page = (this.page + 1) % this.pages) },
        { label: "PREVIOUS", visible: () => this.pages > 1, action: () => (this.page = (this.page + this.pages - 1) % this.pages) },
        {
          label: "BUY",
          action: () => {
            this.index = 0;
            this.mode = "which";
          },
        },
        { label: "EXIT", action: () => (this.mode = "top") },
      ],
      "ITEMS:",
    );
  }

  // ------------------------------------------------------------ for tests

  get showing(): Mode {
    return this.mode;
  }

  get selected(): Character {
    return this.o.party[this.member]!;
  }

  get message(): readonly string[] {
    return this.lines;
  }

  get commandLine(): string {
    if (this.mode === "which") return "BUY WHICH ITEM";
    const bar = this.bar();
    return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
  }

  /** The goods on the page in view, as `NAME price`. */
  get goods(): string[] {
    return this.pageGoods.map((id) => `${this.label(id)} ${ITEMS[id].value}`);
  }

  // ------------------------------------------------------------------ flow

  private bar(): MenuBar {
    if (this.mode === "ask") return this.question!;
    return this.mode === "top" ? this.topBar : this.goodsBar;
  }

  private get pages(): number {
    return Math.max(1, Math.ceil((this.o.stock?.length ?? 0) / PER_PAGE));
  }

  private get pageGoods(): ItemId[] {
    return (this.o.stock ?? []).slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE);
  }

  /** A thing as the shop lists it: by the bundle it is sold in. `10 ARROW(S)`, `4 DART`. [C64] */
  private label(id: ItemId): string {
    return stackLabel(id, ITEMS[id].bundle ?? 1);
  }

  private openGoods(): void {
    this.mode = "goods";
    this.page = 0;
    this.lines = [];
  }

  /** Take a price from a character's own money, or from the pool if that does not reach. Nothing is said if neither does. */
  private charge(ch: Character, gold: number): boolean {
    if (pay(ch, gold)) {
      changeUp(ch);
      return true;
    }
    return payFromHeap(this.pool, gold);
  }

  /** Buy the highlighted thing for the chosen character, if it can pay, has a place for it and can bear it. */
  private buy(): void {
    const id = this.pageGoods[this.index];
    if (!id) {
      this.mode = "goods";
      return;
    }
    const ch = this.selected;
    const def = ITEMS[id];
    const count = def.bundle ?? 1;
    const hasPile = def.bundle !== undefined || def.kind === "ammo" ? (ch.items ?? []).some((i) => i.id === id) : false;
    if (!hasPile && (ch.items ?? []).length >= ITEM_SLOTS) return;
    if (def.weight * count > weightLeft(ch)) return;
    if (wealthInGold(ch) < def.value && heapInGold(this.pool) < def.value) return;
    if (!this.charge(ch, def.value)) return;
    giveItem(ch, id, count);
    this.o.onChanged?.();
  }

  /** HEAL: the temple's cures and their prices, for the chosen character. [FAQ 8.5] */
  private heal(): void {
    const ch = this.selected;
    this.game.push(
      new Picker(this.game, {
        title: `HEAL ${ch.name}`,
        items: () => TEMPLE_CURES.map((c) => ({ label: c.name, note: String(c.cost) })),
        verbs: [
          {
            label: "HEAL",
            action: (i) => {
              const cure = TEMPLE_CURES[i]!;
              if (!this.charge(ch, cure.cost)) return;
              this.game.pop();
              if (cure.heal) restore(ch, rollDice(this.o.rng, cure.heal));
              if (cure.removes) removeEffect(ch, cure.removes);
              // Raise Dead always works and costs a point of constitution. [FAQ 8.5]
              if (cure.raises && ch.status === "dead") {
                ch.status = "okay";
                ch.hp = 1;
                ch.abilities.con = Math.max(0, ch.abilities.con - 1);
              }
              this.lines = ["", `${ch.name} RECEIVES ${cure.name}`];
              this.o.onChanged?.();
            },
          },
        ],
      }),
    );
  }

  /**
   * APPRAISE: a gem or a piece of jewelry of the chosen character is
   * valued, and bought at that price if the party agrees. [FAQ 9.1]
   */
  private appraise(): void {
    const ch = this.selected;
    const purse = purseOf(ch);
    const kind = purse.gems > 0 ? "gems" : purse.jewelry > 0 ? "jewelry" : undefined;
    if (!kind) {
      this.lines = ["", `${ch.name} HAS NOTHING TO APPRAISE`];
      return;
    }
    const { rng } = this.o;
    let value: number;
    if (kind === "gems") value = gemValue(rng.int(1, 100));
    else {
      const [low, high] = jewelryRange(rng.int(1, 100));
      value = rng.int(low, high);
    }
    this.lines = ["", `THE ${kind === "gems" ? "GEM" : "JEWELRY"} IS VALUED AT ${value} GOLD PIECES.`];
    const done = (sell: boolean) => () => {
      this.question = undefined;
      this.mode = "top";
      if (!sell) return;
      giveCoins(ch, kind, -1);
      giveCoins(ch, "gold", value);
      changeUp(ch);
      this.o.onChanged?.();
    };
    this.question = new MenuBar([{ label: "YES", action: done(true) }, { label: "NO", action: done(false) }], "SELL IT:");
    this.mode = "ask";
  }

  /** Leaving deals out whatever is still pooled. [Decision] */
  private exit(): void {
    shareMoney(this.pool, this.o.party);
    this.game.pop();
    this.o.onClose();
  }

  // ----------------------------------------------------------------- input

  onKey(key: string): void {
    if (this.mode === "which") {
      const rows = this.pageGoods.length + 1;
      if (key === "up") this.index = (this.index + rows - 1) % rows;
      else if (key === "down") this.index = (this.index + 1) % rows;
      else if (key === "escape") this.mode = "goods";
      else if (key === "enter" || key === "space") this.buy();
      return;
    }
    if (this.mode === "ask") {
      if (key === "escape") this.question?.hotkey("N");
      else this.question?.handleKey(key);
      return;
    }
    if (key === "escape") {
      if (this.mode === "goods") this.mode = "top";
      else this.exit();
    } else if (this.mode === "top" && key === "up") this.member = (this.member + this.o.party.length - 1) % this.o.party.length;
    else if (this.mode === "top" && key === "down") this.member = (this.member + 1) % this.o.party.length;
    else this.bar().handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.mode === "which") {
      const row = p.row - LIST_ROW;
      if (row >= 0 && row <= this.pageGoods.length) {
        this.index = row;
        this.buy();
      }
      return;
    }
    if (p.row === MENU_ROW) {
      this.bar().click(p.col);
      return;
    }
    const row = rosterRowAt(p.x, p.y);
    if (this.mode === "top" && row !== undefined && row < this.o.party.length) this.member = row;
  }

  // --------------------------------------------------------------- drawing

  draw(screen: Screen): void {
    if (this.mode === "goods" || this.mode === "which") {
      screen.clear(FULLSCREEN.background);
      drawFrame(screen, FULLSCREEN.lines);
      const picking = this.mode === "which";
      const goods = this.pageGoods;
      goods.forEach((id, i) => {
        const colour = picking && i === this.index ? C.White : C.Green;
        screen.text(2, LIST_ROW + i, this.label(id), colour);
        screen.text(PRICE_COL, LIST_ROW + i, String(ITEMS[id].value), colour);
      });
      screen.text(2, LIST_ROW + goods.length, "EXIT", picking && this.index >= goods.length ? C.White : C.Green);
      if (picking) {
        screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
        screen.text(0, MENU_ROW, "BUY WHICH ITEM", C.Green);
      } else this.goodsBar.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green });
      return;
    }
    screen.clear(EXPLORE.background);
    drawFrame(screen, EXPLORE.lines);
    drawPicture(screen, EXPLORE.picture, this.o.picture ?? (this.o.stock ? "shop" : "temple"));
    drawRoster(screen, this.o.party, this.member);
    let row = EXPLORE.text.row;
    for (const line of this.lines) {
      for (const part of line ? wrapText(line, EXPLORE.text.cols) : [""]) screen.text(EXPLORE.text.col, row++, part, C.Green);
    }
    this.bar().draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green });
  }
}
