import type { Game, GameState, Pointer } from "../core/game";
import { DEMO_PARTY } from "../demo/party";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { FULLSCREEN } from "../ui/layout";
import { ListMenu } from "../ui/menu";
import { CombatDemo } from "./combatDemo";
import { ExploreDemo } from "./exploreDemo";
import { FontDemo } from "./fontDemo";
import { SheetDemo } from "./sheetDemo";

const MENU_COL = 11;
const MENU_ROW = 11;

/** Start screen of the engine shell: a menu of the layouts built so far. */
export class TitleState implements GameState {
  readonly name = "title";
  private readonly menu: ListMenu;

  constructor(private readonly game: Game) {
    this.menu = new ListMenu([
      { label: "EXPLORATION SCREEN", action: () => this.game.push(new ExploreDemo(this.game)) },
      { label: "COMBAT SCREEN", action: () => this.game.push(new CombatDemo(this.game)) },
      { label: "CHARACTER SHEET", hotkey: "S", action: () => this.game.push(new SheetDemo(this.game, DEMO_PARTY[0]!)) },
      { label: "FONT AND PALETTE", action: () => this.game.push(new FontDemo(this.game)) },
    ]);
  }

  onKey(key: string): void {
    this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    this.menu.click(p.col, p.row, MENU_COL, MENU_ROW);
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    screen.textCentre(4, "ENGINE SHELL", C.White);
    screen.textCentre(6, "MILESTONE 1", C.Cyan);
    screen.textCentre(7, "THE GAME HAS NO NAME YET", C.Green);
    this.menu.draw(screen, MENU_COL, MENU_ROW);
    screen.textCentre(20, "CURSOR KEYS AND RETURN, OR CLICK", C.Green);
    screen.textCentre(21, "ESC GOES BACK", C.Green);
  }
}
