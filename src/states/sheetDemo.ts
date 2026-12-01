import type { Game, GameState, Pointer } from "../core/game";
import { drawPlaceholderPortrait } from "../demo/art";
import type { DemoCharacter } from "../demo/party";
import { drawFrame, rectLines } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MenuBar } from "../ui/menu";

/** Frame of the full-screen layout plus a portrait box in the top right corner. */
const LINES = [...FULLSCREEN.lines, ...rectLines(27, 0, 39, 12)];
const PORTRAIT = { x: 28 * 8, y: 8, w: 88, h: 88 };

/** The full-screen layout, shown as a character sheet with placeholder values. */
export class SheetDemo implements GameState {
  readonly name = "sheet-demo";
  private note = "";
  private readonly menu: MenuBar;

  constructor(
    private readonly game: Game,
    private readonly character: DemoCharacter,
  ) {
    const later = (what: string) => () => {
      this.note = `${what}: NOT IN THIS MILESTONE`;
    };
    this.menu = new MenuBar([
      { label: "ITEMS", action: later("ITEMS") },
      { label: "SPELLS", visible: () => this.character.caster, action: later("SPELLS") },
      { label: "TRADE", action: later("TRADE") },
      { label: "DROP", action: later("DROP") },
      { label: "EXIT", action: () => this.game.pop() },
    ]);
  }

  onKey(key: string): void {
    if (key === "escape") this.game.pop();
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (p.row === MENU_ROW) this.menu.click(p.col);
  }

  draw(screen: Screen): void {
    const ch = this.character;
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, LINES);
    drawPlaceholderPortrait(screen, PORTRAIT);

    const label = (col: number, row: number, name: string, value: string | number, colour: number = C.Green) => {
      screen.text(col, row, name, C.Green);
      screen.text(col + name.length + 1, row, String(value), colour);
    };

    screen.text(1, 1, ch.name, C.Cyan);
    screen.text(1, 3, `${ch.sex} ${ch.race}`, C.Green);
    label(1, 4, "AGE", ch.age);
    screen.text(1, 5, ch.alignment, C.Green);
    screen.text(1, 6, ch.classes, C.Green);

    const a = ch.abilities;
    const abilities: [string, string | number][] = [
      ["STR", a.str], ["INT", a.int], ["WIS", a.wis], ["DEX", a.dex], ["CON", a.con], ["CHA", a.cha],
    ];
    abilities.forEach(([name, value], i) => label(1, 8 + i, name, value));

    label(12, 8, "LEVEL", ch.level);
    label(12, 9, "EXP", ch.exp);
    label(12, 11, "GOLD", 0);

    label(1, 15, "AC", ch.ac);
    label(12, 15, "THAC0", ch.thac0);
    label(24, 15, "MOVEMENT", ch.movement);
    label(1, 16, "HP", `${ch.hp}/${ch.hpMax}`, ch.hp < ch.hpMax ? C.Yellow : C.Green);
    label(12, 16, "DAMAGE", ch.damage);

    label(1, 18, "WEAPON", ch.weapon);
    label(1, 19, "ARMOR", ch.armour);
    label(1, 21, "STATUS", "OKAY");

    if (this.note) screen.text(1, 22, this.note, C.Yellow);
    this.menu.draw(screen);
  }
}
