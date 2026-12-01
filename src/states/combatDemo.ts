import type { Game, GameState, Pointer } from "../core/game";
import { iconColours, iconSprite } from "../art/icons";
import { drawWallTile } from "../demo/art";
import { demoParty } from "../demo/party";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { armourClass, damageText, isCaster } from "../rules/character";
import { COMBAT, MENU_ROW } from "../ui/layout";
import { MenuBar } from "../ui/menu";
import { wrapText } from "../ui/text";
import { CharacterSheet } from "./sheet";

const N = COMBAT.tilesAcross;
const WALLS = new Set(["0,1", "1,1", "2,1", "3,1", "0,6", "1,6", "2,6"]);
const START: [number, number][] = [[2, 3], [3, 3], [4, 3], [3, 4], [4, 4], [5, 4]];
const MOVES = 9;

/** The combat layout: tile map, info panel, status line and command line, with placeholder figures. */
export class CombatDemo implements GameState {
  readonly name = "combat-demo";
  private readonly party = demoParty();
  private readonly pos = START.map(([x, y]) => ({ x, y }));
  private active = 0;
  private moving = false;
  private movesLeft = MOVES;
  private message = "THE ACTIVE FIGURE IS BOXED. PICK MOVE, THEN USE THE CURSOR KEYS.";
  private readonly menu: MenuBar;

  constructor(private readonly game: Game) {
    const later = (what: string) => () => {
      this.message = `${what} IS NOT PART OF THIS MILESTONE.`;
    };
    this.menu = new MenuBar([
      {
        label: "MOVE",
        visible: () => this.movesLeft > 0,
        action: () => {
          this.moving = true;
          this.message = "";
        },
      },
      { label: "VIEW", action: () => this.game.push(new CharacterSheet(this.game, this.party[this.active]!)) },
      { label: "AIM", action: later("AIMING") },
      { label: "CAST", visible: () => isCaster(this.party[this.active]!), action: later("CASTING") },
      { label: "QUICK", action: later("COMPUTER CONTROL") },
      { label: "DONE", action: () => this.endTurn() },
    ]);
  }

  private endTurn(): void {
    this.active = (this.active + 1) % this.pos.length;
    this.movesLeft = MOVES;
    this.moving = false;
    this.message = "";
  }

  private tryMove(dx: number, dy: number): void {
    const from = this.pos[this.active]!;
    const x = from.x + dx;
    const y = from.y + dy;
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    if (WALLS.has(`${x},${y}`) || this.pos.some((p) => p.x === x && p.y === y)) return;
    from.x = x;
    from.y = y;
    if (--this.movesLeft === 0) this.moving = false;
  }

  onKey(key: string): void {
    if (this.moving) {
      if (key === "up") this.tryMove(0, -1);
      else if (key === "down") this.tryMove(0, 1);
      else if (key === "left") this.tryMove(-1, 0);
      else if (key === "right") this.tryMove(1, 0);
      else if (key === "enter" || key === "escape") this.moving = false;
      return;
    }
    if (key === "escape") this.game.pop();
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.moving) {
      // A click on a tile next to the active figure steps onto it.
      const { map, tile } = COMBAT;
      const tx = Math.floor((p.x - map.x) / tile);
      const ty = Math.floor((p.y - map.y) / tile);
      const from = this.pos[this.active]!;
      if (Math.abs(tx - from.x) + Math.abs(ty - from.y) === 1) this.tryMove(tx - from.x, ty - from.y);
      else this.moving = false;
      return;
    }
    if (p.row === MENU_ROW) this.menu.click(p.col);
  }

  draw(screen: Screen): void {
    const { map, tile, info, statusRow } = COMBAT;
    screen.clear(C.Black);
    screen.fillRect(0, 0, 320, statusRow * 8, COMBAT.background);
    drawFrame(screen, COMBAT.lines);

    for (const key of WALLS) {
      const [x, y] = key.split(",").map(Number) as [number, number];
      drawWallTile(screen, map.x + x * tile, map.y + y * tile, tile);
    }
    this.pos.forEach((p, i) => {
      const x = map.x + p.x * tile;
      const y = map.y + p.y * tile;
      const icon = this.party[i]!.icon;
      // The figure whose turn it is strikes its action pose while it moves.
      screen.blit(iconSprite(icon, i === this.active && this.moving ? "action" : "ready"), x, y, iconColours(icon));
      if (i === this.active) screen.strokeRect(x, y, tile, tile, C.White);
    });

    const ch = this.party[this.active]!;
    screen.text(info.col, 1, ch.name, C.Cyan);
    screen.text(info.col, 3, `HIT POINTS ${ch.hp}`, ch.hp < ch.hpMax ? C.Yellow : C.LightGreen);
    screen.text(info.col, 5, `AC ${armourClass(ch)}`, C.LightGreen);
    screen.text(info.col, 7, `DAMAGE ${damageText(ch)}`, C.LightGreen);
    wrapText(this.message, info.cols).forEach((line, i) => screen.text(info.col, 10 + i, line, C.White));

    if (this.moving) {
      screen.text(0, statusRow, `MOVES LEFT = ${this.movesLeft}`, C.Green);
      screen.text(0, MENU_ROW, "(USE CURSOR KEYS) RETURN TO STOP", C.White);
    } else {
      this.menu.draw(screen);
    }
  }
}
