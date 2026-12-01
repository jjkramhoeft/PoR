import type { Game, GameState, Pointer } from "../core/game";
import { FONT_CHARS } from "../gfx/font";
import { drawFrame } from "../gfx/frame";
import { C, PALETTE_NAMES } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MenuBar } from "../ui/menu";

/** Every glyph of the font and every colour of the palette, for checking them by eye. */
export class FontDemo implements GameState {
  readonly name = "font-demo";
  private readonly menu: MenuBar;

  constructor(private readonly game: Game) {
    this.menu = new MenuBar([{ label: "EXIT", action: () => this.game.pop() }]);
  }

  onKey(key: string): void {
    if (key === "escape") this.game.pop();
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (p.row === MENU_ROW) this.menu.click(p.col);
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);

    screen.text(2, 2, "FONT", C.White);
    const chars = FONT_CHARS.join("");
    for (let i = 0; i * 36 < chars.length; i++) screen.text(2, 4 + i, chars.slice(i * 36, i * 36 + 36), C.Green);
    screen.text(2, 7, "THE QUICK BROWN FOX JUMPS OVER THE", C.Cyan);
    screen.text(2, 8, "LAZY DOG. 0123456789 (18/00) +1, -2!", C.Cyan);

    screen.text(2, 10, "PALETTE", C.White);
    PALETTE_NAMES.forEach((name, i) => {
      const col = i < 8 ? 2 : 21;
      const row = 12 + (i % 8);
      screen.fillRect(col * 8, row * 8, 16, 8, i);
      if (i === C.Black) screen.strokeRect(col * 8, row * 8, 16, 8, C.DarkGrey);
      screen.text(col + 3, row, `${String(i).padStart(2, " ")} ${name}`, i === C.Black ? C.Grey : i);
    });

    this.menu.draw(screen);
  }
}
