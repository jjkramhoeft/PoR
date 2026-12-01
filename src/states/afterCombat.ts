import type { Award, CombatResult } from "../combat/combat";
import type { Game, GameState } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { wrapText } from "../ui/text";

/**
 * The screen after a fight: the experience each character receives, or the
 * end of the party. Return goes on.
 */
export class AfterCombat implements GameState {
  readonly name = "after-combat";
  readonly lines: string[];
  private readonly title: string;

  constructor(
    private readonly game: Game,
    readonly result: CombatResult,
    readonly award: Award,
    private readonly onClose: () => void = () => this.game.pop(),
  ) {
    if (result === "won") {
      this.title = "";
      this.lines = ["THE PARTY HAS WON !", "", `EACH SHARE IS ${award.share}`, "EXPERIENCE POINTS"];
    } else if (result === "fled") {
      this.title = "";
      this.lines = ["THE PARTY HAS FLED"];
    } else {
      this.title = "THE END!";
      this.lines = wrapText("THE MONSTERS REJOICE FOR THE PARTY HAS BEEN DESTROYED", FULLSCREEN.text.cols - 4);
    }
  }

  onKey(key: string): void {
    if (key === "enter" || key === "space" || key === "escape") this.onClose();
  }

  onPointer(): void {
    this.onClose();
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    if (this.title) screen.textCentre(1, this.title, C.White);
    // The won screen starts on row 6. [C64] The lost one is laid out as on DOS.
    const top = this.result === "lost" ? 4 : 6;
    this.lines.forEach((line, i) => screen.text(1, top + i, line, C.Green));
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, "PRESS <RETURN> OR BUTTON TO CONTINUE", C.White);
  }
}
