import { PORTRAIT_BODIES, PORTRAIT_HEADS, PORTRAIT_SIZE, drawPortrait } from "../art/portraits";
import type { Game, GameState, Pointer } from "../core/game";
import { type FrameLine, drawFrame, rectLines } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { ABILITY_IDS, ABILITY_SHORT, type AbilityId } from "../rules/abilities";
import {
  type Character,
  armourClass,
  classText,
  damageText,
  describe,
  levelText,
  statusText,
  strengthOf,
  thac0,
  weaponOf,
} from "../rules/character";
import { COIN_NAMES, coinCount, purseOf } from "../rules/money";
import { abilityRange } from "../rules/races";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";
import { ItemList, MoneyScreen } from "./items";

/** The character sheet's frame with the portrait box in the top right corner. [C64] */
const PORTRAIT_LINES: FrameLine[] = [...FULLSCREEN.lines, ...rectLines(27, 0, 39, 12)];
const PORTRAIT_AT = { x: 28 * 8, y: 8, w: PORTRAIT_SIZE, h: PORTRAIT_SIZE };

export interface SheetOptions {
  /** Show the portrait box. The creation and MODIFY screens leave it out. */
  portrait?: boolean;
  /** An ability to draw highlighted, as MODIFY does for the one being changed. */
  highlight?: AbilityId;
  /** Background colour; black unless the sheet is opened in a fight. */
  background?: number;
}

/** Draw the character sheet, laid out as on the C64: everything but the command line. */
export function drawSheet(screen: Screen, ch: Character, options: SheetOptions = {}): void {
  screen.clear(options.background ?? FULLSCREEN.background);
  drawFrame(screen, options.portrait ? PORTRAIT_LINES : FULLSCREEN.lines);
  if (options.portrait) drawPortrait(screen, PORTRAIT_AT, ch.portrait);

  screen.text(1, 1, ch.name, C.Cyan);
  screen.text(1, 3, describe(ch), C.White);
  screen.text(1, 4, ch.alignment.toUpperCase(), C.White);
  screen.text(1, 5, classText(ch), C.White);

  ABILITY_IDS.forEach((id, i) => {
    const value = id === "str" ? strengthOf(ch) : String(ch.abilities[id]);
    screen.text(1, 7 + i, `${ABILITY_SHORT[id]} ${value}`, id === options.highlight ? C.Yellow : C.Green);
  });
  // Every kind of money the character has, the dearest first, gold always. [C64] showed platinum above gold;
  // the order of the rest is a [Decision].
  const purse = purseOf(ch);
  let moneyRow = 7;
  for (const kind of ["platinum", "gold", "electrum", "silver", "copper", "gems", "jewelry"] as const) {
    if (kind !== "gold" && purse[kind] === 0) continue;
    screen.text(12, moneyRow, COIN_NAMES[kind], C.Green);
    screen.text(21, moneyRow, String(purse[kind]), C.Green);
    moneyRow++;
  }

  const level = `LEVEL ${levelText(ch)}`;
  screen.text(1, 14, level, C.White);
  screen.text(Math.max(12, level.length + 2), 14, `EXP ${ch.exp}`, C.White);
  screen.text(1, 15, "HITPOINTS", C.White);
  screen.text(11, 15, String(ch.hp), ch.hp < ch.hpMax ? C.Yellow : C.Green);

  screen.text(1, 17, `AC ${armourClass(ch)}`, C.Green);
  // The readied weapon is named on the row above THAC0. [C64] `sheet-with-item.png`
  if (weaponOf(ch).name) screen.text(1, 19, weaponOf(ch).name, C.Green);
  // The C64 sheet spells it with the letter O (`create-save.png`).
  screen.text(1, 20, `THACO ${thac0(ch)}`, C.Green);
  screen.text(11, 20, `DAMAGE ${damageText(ch)}`, C.Green);
  screen.text(1, 22, statusText(ch), C.Green);
}

function hintLine(screen: Screen, words: string): void {
  screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
  screen.text(0, MENU_ROW, words, C.Green);
}

export interface SheetViewOptions {
  /** Opened in a fight: no portrait, the combat screen's grey, and only `EXIT`. */
  combat?: boolean;
  /** The party, where the character's things and money can be handled: on the road, in camp, in a shop. */
  party?: readonly Character[];
  /** True in a shop, where things can also be sold. */
  shop?: boolean;
  onChanged?: () => void;
}

/**
 * Looking at a character: the sheet with its portrait. Opened in a fight it
 * has no portrait and keeps the dark grey of the combat screen. [C64]
 */
export class CharacterSheet implements GameState {
  readonly name = "sheet";
  private readonly menu: MenuBar;

  constructor(
    private readonly game: Game,
    readonly character: Character,
    private readonly options: SheetViewOptions = {},
  ) {
    const { party } = options;
    const others = () => (party ?? []).filter((ch) => ch !== character);
    const rich = () => coinCount(purseOf(character)) > 0;
    const money = (action: "TRADE" | "DROP") => () =>
      this.game.push(new MoneyScreen(this.game, character, others(), action, options.onChanged));
    // `VIEW:ITEMS TRADE DROP EXIT` for a character with things; with none, `VIEW: EXIT`. [C64] `sheet-items-menu.png`
    this.menu = new MenuBar(
      [
        {
          label: "ITEMS",
          visible: () => party !== undefined && (character.items ?? []).length > 0,
          action: () =>
            this.game.push(new ItemList(this.game, character, { party: party ?? [], shop: options.shop, onChanged: options.onChanged })),
        },
        { label: "TRADE", visible: () => party !== undefined && rich() && others().length > 0, action: money("TRADE") },
        { label: "DROP", visible: () => party !== undefined && rich(), action: money("DROP") },
        { label: "EXIT", action: () => this.game.pop() },
      ],
      "VIEW:",
    );
  }

  onKey(key: string): void {
    if (key === "escape") this.game.pop();
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (p.row === MENU_ROW) this.menu.click(p.col);
  }

  draw(screen: Screen): void {
    if (this.options.combat) {
      drawSheet(screen, this.character, { background: C.DarkGrey });
      this.menu.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green, background: C.DarkGrey });
      return;
    }
    drawSheet(screen, this.character, { portrait: true });
    this.menu.draw(screen);
  }
}

/**
 * The portrait editor of character creation: HEAD and BODY each step to the
 * next picture and wrap round at the end of the list; KEEP moves on. [C64]
 */
export class PortraitEditor implements GameState {
  readonly name = "portrait-editor";
  private readonly menu: MenuBar;

  constructor(
    readonly character: Character,
    onKeep: () => void,
  ) {
    const look = character.portrait;
    this.menu = new MenuBar(
      [
        { label: "HEAD", action: () => (look.head = (look.head + 1) % PORTRAIT_HEADS.length) },
        { label: "BODY", action: () => (look.body = (look.body + 1) % PORTRAIT_BODIES.length) },
        { label: "KEEP", action: onKeep },
      ],
      "CHANGE:",
    );
  }

  onKey(key: string): void {
    this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (p.row === MENU_ROW) this.menu.click(p.col);
  }

  draw(screen: Screen): void {
    drawSheet(screen, this.character, { portrait: true });
    this.menu.draw(screen);
  }
}

/**
 * MODIFY CHARACTER: change the ability scores by hand, inside what the
 * character's race and gender allow. Up and Down pick a score, Left and
 * Right lower and raise it, Return keeps the result. [C64]
 */
export class ModifyCharacter implements GameState {
  readonly name = "modify";
  private at = 0;

  constructor(
    private readonly game: Game,
    readonly character: Character,
    private readonly onKeep: () => void,
  ) {}

  private change(delta: number): void {
    const ch = this.character;
    const id = ABILITY_IDS[this.at]!;
    const [min, max] = abilityRange(ch.race, ch.gender, id);
    ch.abilities[id] = Math.min(max, Math.max(min, ch.abilities[id] + delta));
    // Exceptional strength belongs to a rolled 18; a changed score has none.
    if (id === "str") ch.strPercent = 0;
  }

  onKey(key: string): void {
    const n = ABILITY_IDS.length;
    if (key === "up") this.at = (this.at + n - 1) % n;
    else if (key === "down") this.at = (this.at + 1) % n;
    else if (key === "left") this.change(-1);
    else if (key === "right") this.change(1);
    else if (key === "enter" || key === "escape") this.keep();
  }

  onPointer(p: Pointer): void {
    if (p.row === MENU_ROW) this.keep();
    else if (p.row >= 7 && p.row < 7 + ABILITY_IDS.length) this.at = p.row - 7;
  }

  private keep(): void {
    this.onKeep();
    this.game.pop();
  }

  draw(screen: Screen): void {
    drawSheet(screen, this.character, { highlight: ABILITY_IDS[this.at] });
    hintLine(screen, "LEFT-, RIGHT+, RETURN OR BUTTON=KEEP");
  }
}
