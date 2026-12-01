import type { Game, GameState, Pointer } from "../core/game";
import { drawPlaceholderView } from "../demo/art";
import { DEMO_PARTY } from "../demo/party";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { EXPLORE, MENU_ROW } from "../ui/layout";
import { MenuBar } from "../ui/menu";
import { TextPager } from "../ui/text";
import { SheetDemo } from "./sheetDemo";

const INTRO =
  "THIS IS THE EXPLORATION LAYOUT: PICTURE WINDOW, PARTY ROSTER, STATUS LINE, " +
  "TEXT WINDOW AND COMMAND LINE. THE CORRIDOR IS A PLACEHOLDER; THE REAL " +
  "FIRST-PERSON VIEW COMES WITH THE NEXT MILESTONE.\n" +
  "LEFT AND RIGHT MOVE THE HIGHLIGHT ON THE COMMAND LINE, RETURN PICKS IT, AND " +
  "THE FIRST LETTER OF A WORD PICKS IT DIRECTLY. UP AND DOWN CHOOSE A PARTY " +
  "MEMBER. CAST IS ONLY OFFERED TO SPELLCASTERS. ESC RETURNS TO THE TITLE SCREEN.";

/** The exploration layout with placeholder content. */
export class ExploreDemo implements GameState {
  readonly name = "explore-demo";
  private search = false;
  private member = 0;
  private readonly pager = new TextPager(EXPLORE.text.cols, EXPLORE.text.rows);
  private readonly menu: MenuBar;

  constructor(private readonly game: Game) {
    const later = (what: string) => () => this.pager.set(`${what} IS NOT PART OF THIS MILESTONE.`);
    this.menu = new MenuBar([
      { label: "MOVE", action: later("MOVING") },
      { label: "VIEW", action: () => this.game.push(new SheetDemo(this.game, DEMO_PARTY[this.member]!)) },
      { label: "CAST", visible: () => DEMO_PARTY[this.member]!.caster, action: later("CASTING") },
      { label: "AREA", action: later("THE AREA VIEW") },
      { label: "ENCAMP", action: later("CAMPING") },
      {
        label: "SEARCH",
        action: () => {
          this.search = !this.search;
          this.pager.set(this.search ? "YOU SEARCH AS YOU GO." : "YOU STOP SEARCHING.");
        },
      },
      { label: "LOOK", action: () => this.pager.set("YOU SEE NOTHING OF INTEREST.") },
    ]);
    this.pager.set(INTRO);
  }

  onKey(key: string): void {
    // A waiting page of text takes Return and Space before anything else.
    if (this.pager.hasMore) {
      if (key === "enter" || key === "space") this.pager.next();
      else if (key === "escape") this.game.pop();
      return;
    }
    if (key === "escape") this.game.pop();
    else if (key === "up") this.member = (this.member + DEMO_PARTY.length - 1) % DEMO_PARTY.length;
    else if (key === "down") this.member = (this.member + 1) % DEMO_PARTY.length;
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.pager.hasMore) {
      this.pager.next();
      return;
    }
    if (p.row === MENU_ROW) {
      this.menu.click(p.col);
      return;
    }
    const { roster } = EXPLORE;
    const index = Math.floor((p.y - roster.firstY) / 8);
    if (p.col >= roster.col && p.y >= roster.firstY && index < DEMO_PARTY.length) this.member = index;
  }

  draw(screen: Screen): void {
    screen.clear(EXPLORE.background);
    drawFrame(screen, EXPLORE.lines);
    drawPlaceholderView(screen, EXPLORE.picture);

    const { roster, status, text } = EXPLORE;
    screen.textPx(roster.col * 8, roster.headerY, "NAME", C.White);
    screen.textPx((roster.acEndCol - 1) * 8, roster.headerY, "AC", C.White);
    screen.textPx((roster.hpEndCol - 1) * 8, roster.headerY, "HP", C.White);
    DEMO_PARTY.slice(0, roster.maxRows).forEach((ch, i) => {
      const y = roster.firstY + i * 8;
      const ac = String(ch.ac);
      const hp = String(ch.hp);
      screen.textPx(roster.col * 8, y, ch.name, i === this.member ? C.White : C.Cyan);
      screen.textPx((roster.acEndCol - ac.length + 1) * 8, y, ac, C.Green);
      screen.textPx((roster.hpEndCol - hp.length + 1) * 8, y, hp, ch.hp < ch.hpMax ? C.Yellow : C.Green);
    });

    screen.textPx(status.col * 8, status.y, `N 0:00 7,7${this.search ? " SEARCH" : ""}`, C.Green);

    this.pager.lines.forEach((line, i) => screen.text(text.col, text.row + i, line, C.Green));

    if (this.pager.hasMore) {
      screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
      screen.text(0, MENU_ROW, "PRESS RETURN TO CONTINUE", C.White);
    } else {
      this.menu.draw(screen);
    }
  }
}
