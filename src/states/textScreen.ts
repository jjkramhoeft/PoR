import type { Game, GameState } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";

/**
 * A full screen of lines that waits for a key: what DISPLAY shows about a
 * character, a journal page. [C64] `camp-display.png`
 */
export class TextScreen implements GameState {
  readonly name = "text-screen";

  constructor(
    private readonly game: Game,
    readonly lines: readonly string[],
    private readonly options: { prompt?: string; onClose?: () => void; firstColour?: number } = {},
  ) {}

  private close(): void {
    this.game.pop();
    this.options.onClose?.();
  }

  onKey(): void {
    this.close();
  }

  onPointer(): void {
    this.close();
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    this.lines.slice(0, FULLSCREEN.text.rows).forEach((line, i) => {
      screen.text(FULLSCREEN.text.col, FULLSCREEN.text.row + i, line, i === 0 ? (this.options.firstColour ?? C.Green) : C.Green);
    });
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, this.options.prompt ?? "PRESS ANY KEY TO CONTINUE", C.White);
  }
}
