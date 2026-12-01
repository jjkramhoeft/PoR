import type { Game, GameState, Pointer } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { Session } from "../party/session";
import { FULLSCREEN } from "../ui/layout";
import { ListMenu } from "../ui/menu";
import { CombatDemo } from "./combatDemo";
import { Explore } from "./explore";
import { FontDemo } from "./fontDemo";
import { PartyMenu } from "./partyMenu";

const MENU_COL = 11;
const MENU_ROW = 11;

/** Start screen of the engine shell: a menu of what has been built so far. */
export class TitleState implements GameState {
  readonly name = "title";
  private readonly menu: ListMenu;

  constructor(
    private readonly game: Game,
    private readonly session: Session = new Session(),
  ) {
    this.menu = new ListMenu([
      { label: "PARTY AND CHARACTERS", action: () => this.game.push(new PartyMenu(this.game, this.session)) },
      {
        // Walks with the party if one has been picked, otherwise with a ready-made one.
        label: "EXPLORE TEST AREA",
        action: () => this.game.push(new Explore(this.game, { party: this.session.roster.party, rng: this.session.rng })),
      },
      { label: "COMBAT SCREEN", action: () => this.game.push(new CombatDemo(this.game)) },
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
    screen.textCentre(6, "MILESTONE 3", C.Cyan);
    screen.textCentre(7, "THE GAME HAS NO NAME YET", C.Green);
    this.menu.draw(screen, MENU_COL, MENU_ROW);
    screen.textCentre(20, "CURSOR KEYS AND RETURN, OR CLICK", C.Green);
    screen.textCentre(21, "ESC GOES BACK", C.Green);
  }
}
