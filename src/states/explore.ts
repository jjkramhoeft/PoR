import type { Game, GameState, Pointer } from "../core/game";
import { Rng } from "../core/rng";
import { fieldFromArea } from "../combat/setup";
import { demoParty } from "../demo/party";
import { buildTestArea } from "../demo/testArea";
import { startTestFight } from "../demo/testFight";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Character, armourClass, hasClass, isCaster } from "../rules/character";
import { EXPLORE, MENU_ROW } from "../ui/layout";
import { MenuBar } from "../ui/menu";
import { TextPager } from "../ui/text";
import { Area, type AreaData, DIR_LETTERS, type Position } from "../world/area";
import { drawAreaMap } from "../world/areaMap";
import { GameClock, SEARCH_MINUTES, STEP_MINUTES } from "../world/clock";
import { stepForward, turnAround, turnLeft, turnRight } from "../world/movement";
import { drawView3d } from "../world/view3d";
import { TEST_WALLS, WALL_SETS } from "../world/walls";
import { CharacterSheet } from "./sheet";

const INTRO =
  "THIS IS A TEST AREA FOR WALKING AROUND: A STREET, A SQUARE, A BRICK HALL, " +
  "TIMBER SHEDS AND A STONE KEEP. NOTHING LIVES HERE YET.\n" +
  "PICK MOVE, THEN WALK AND TURN WITH THE CURSOR KEYS OR I, J, K AND M. RETURN " +
  "GIVES THE MENU BACK. AREA SWITCHES TO THE OVERHEAD VIEW. A STEP TAKES ONE " +
  "MINUTE, OR TEN WHILE SEARCHING.\n" +
  "F ON THE MENU STARTS A PRACTICE FIGHT WHERE THE PARTY STANDS.";

const MOVE_HINT = "I,J,K,M OR CURSOR KEYS, RETURN FOR MENU";
/** Half a blink of the party marker in the overhead view. */
const BLINK_MS = 250;

/**
 * Chances of opening a barred door. Placeholders: the real odds depend on a
 * character's strength (the Open Doors columns of [FAQ 7.5.1], one for easy
 * doors and one for hard ones) and thieving skill, which do not exist yet.
 */
const BASH_CHANCE = 1 / 3;
const PICK_CHANCE = 1 / 4;

type Move = "forward" | "left" | "right" | "around";

const MOVE_KEYS: Readonly<Record<string, Move>> = {
  up: "forward", I: "forward",
  left: "left", J: "left",
  right: "right", K: "right",
  down: "around", M: "around",
};

export interface ExploreOptions {
  area?: AreaData;
  /** The characters who walk the area. Without one, a ready-made party of six. */
  party?: readonly Character[];
  /** Decides the dice rolls; pass a seeded one to replay a walk in a test. */
  rng?: Rng;
  /** Called when a fight has changed the party's hit points or experience. */
  onPartyChanged?: () => void;
}

/** Walking through an area in the first-person view or the overhead view. */
export class Explore implements GameState {
  readonly name = "explore";
  readonly area: Area;
  readonly clock = new GameClock();
  private pos: Position;
  private search = false;
  private overhead = false;
  private moving = false;
  private member = 0;
  private blinkMs = 0;
  private readonly rng: Rng;
  private readonly party: readonly Character[];
  private readonly onPartyChanged: () => void;
  private readonly pager = new TextPager(EXPLORE.text.cols, EXPLORE.text.rows);
  private readonly menu: MenuBar;
  /** A question that has to be answered before anything else, such as what to do about a locked door. */
  private prompt: MenuBar | undefined;

  constructor(
    private readonly game: Game,
    options: ExploreOptions = {},
  ) {
    this.area = new Area(options.area ?? buildTestArea());
    this.pos = { ...this.area.data.start };
    this.rng = options.rng ?? new Rng(Date.now());
    this.party = options.party && options.party.length > 0 ? options.party : demoParty();
    this.onPartyChanged = options.onPartyChanged ?? (() => {});
    const later = (what: string) => () => this.pager.set(`${what} COMES WITH A LATER MILESTONE.`);
    this.menu = new MenuBar([
      {
        label: "MOVE",
        action: () => {
          this.moving = true;
          this.pager.set("");
        },
      },
      { label: "VIEW", action: () => this.game.push(new CharacterSheet(this.game, this.party[this.member]!)) },
      { label: "CAST", visible: () => isCaster(this.party[this.member]!), action: later("CASTING") },
      { label: "AREA", action: () => this.toggleOverhead() },
      { label: "ENCAMP", action: later("CAMPING") },
      {
        label: "SEARCH",
        action: () => {
          this.search = !this.search;
          this.pager.set("");
        },
      },
      {
        label: "LOOK",
        action: () => {
          this.clock.advance(SEARCH_MINUTES);
          this.pager.set("YOU LOOK AROUND AND FIND NOTHING.");
        },
      },
    ]);
    this.pager.set(INTRO);
  }

  get position(): Position {
    return this.pos;
  }

  get searching(): boolean {
    return this.search;
  }

  /** True while the overhead view is shown instead of the first-person view. */
  get overheadView(): boolean {
    return this.overhead;
  }

  /** The status line under the roster: facing, time, position and the search mark. */
  get status(): string {
    const { x, y, facing } = this.pos;
    return `${DIR_LETTERS[facing]} ${this.clock} ${x},${y}${this.search ? " SEARCH" : ""}`;
  }

  /** The text window's current lines. */
  get message(): readonly string[] {
    return this.pager.lines;
  }

  private toggleOverhead(): void {
    if (!this.overhead && !this.area.data.areaMapAllowed) {
      this.pager.set("THERE IS NO AREA VIEW HERE.");
      return;
    }
    this.overhead = !this.overhead;
    this.blinkMs = 0;
    this.pager.set("");
  }

  private move(move: Move): void {
    this.pager.set("");
    this.blinkMs = 0;
    if (move === "left") this.pos = turnLeft(this.pos);
    else if (move === "right") this.pos = turnRight(this.pos);
    else if (move === "around") this.pos = turnAround(this.pos);
    else this.forward();
  }

  private forward(): void {
    const step = stepForward(this.area, this.pos);
    if (step.blockedBy === "locked") {
      this.askAboutLock();
      return;
    }
    if (step.blockedBy) return;
    this.pos = step.pos;
    this.clock.advance(this.search ? SEARCH_MINUTES : STEP_MINUTES);
  }

  /**
   * A practice fight on a battlefield made from the map around the party.
   * A stand-in until events bring encounters; a round takes a minute.
   */
  private practiceFight(): void {
    this.pager.set("");
    startTestFight(this.game, this.party, this.rng, {
      plan: fieldFromArea(this.area, this.pos),
      onDone: (_result, minutes) => {
        this.clock.advance(minutes);
        this.onPartyChanged();
      },
    });
  }

  private askAboutLock(): void {
    this.pager.set("THE DOOR IS LOCKED.");
    const attempt = (chance: number, opened: string, held: string) => () => {
      if (!this.rng.chance(chance)) {
        this.pager.set(held);
        return;
      }
      this.area.unlock(this.pos.x, this.pos.y, this.pos.facing);
      this.prompt = undefined;
      this.forward();
      this.pager.set(opened);
    };
    this.prompt = new MenuBar([
      { label: "BASH", action: attempt(BASH_CHANCE, "THE DOOR BURSTS OPEN.", "THE DOOR HOLDS.") },
      {
        label: "PICKLOCK",
        visible: () => this.party.some((ch) => hasClass(ch, "thief")),
        action: attempt(PICK_CHANCE, "THE LOCK CLICKS OPEN.", "THE LOCK RESISTS."),
      },
      { label: "QUIT", action: () => this.dismissPrompt() },
    ]);
  }

  private dismissPrompt(): void {
    this.prompt = undefined;
    this.pager.set("");
  }

  onKey(key: string): void {
    // A waiting page of text takes Return and Space before anything else.
    if (this.pager.hasMore) {
      if (key === "enter" || key === "space") this.pager.next();
      else if (key === "escape") this.game.pop();
      return;
    }
    if (this.prompt) {
      if (key === "escape") this.dismissPrompt();
      else this.prompt.handleKey(key);
      return;
    }
    if (this.moving) {
      const move = MOVE_KEYS[key];
      if (move) this.move(move);
      else if (key === "enter" || key === "escape") this.moving = false;
      return;
    }
    if (key === "escape") this.game.pop();
    else if (key === "F") this.practiceFight();
    else if (key === "up") this.member = (this.member + this.party.length - 1) % this.party.length;
    else if (key === "down") this.member = (this.member + 1) % this.party.length;
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.pager.hasMore) {
      this.pager.next();
      return;
    }
    if (this.prompt) {
      if (p.row === MENU_ROW) this.prompt.click(p.col);
      return;
    }
    if (p.row === MENU_ROW) {
      if (this.moving) this.moving = false;
      else this.menu.click(p.col);
      return;
    }
    const { picture, roster } = EXPLORE;
    const vx = p.x - picture.x;
    const vy = p.y - picture.y;
    if (vx >= 0 && vy >= 0 && vx < picture.w && vy < picture.h) {
      // The picture is a direction pad: sides turn, the middle walks, its foot turns about.
      const third = picture.w / 3;
      if (vx < third) this.move("left");
      else if (vx >= picture.w - third) this.move("right");
      else this.move(vy < (picture.h * 2) / 3 ? "forward" : "around");
      return;
    }
    const index = Math.floor((p.y - roster.firstY) / 8);
    if (p.col >= roster.col && p.y >= roster.firstY && index < this.party.length) this.member = index;
  }

  update(dtMs: number): void {
    this.blinkMs = (this.blinkMs + dtMs) % (BLINK_MS * 2);
  }

  draw(screen: Screen): void {
    screen.clear(EXPLORE.background);
    drawFrame(screen, EXPLORE.lines);
    const { picture, roster, status, text } = EXPLORE;
    if (this.overhead) drawAreaMap(screen, picture, this.area, this.pos, this.blinkMs < BLINK_MS);
    else drawView3d(screen, picture, this.area, this.pos, WALL_SETS[this.area.data.wallSet] ?? TEST_WALLS);

    screen.textPx(roster.col * 8, roster.headerY, "NAME", C.White);
    screen.textPx((roster.acEndCol - 1) * 8, roster.headerY, "AC", C.White);
    screen.textPx((roster.hpEndCol - 1) * 8, roster.headerY, "HP", C.White);
    this.party.slice(0, roster.maxRows).forEach((ch, i) => {
      const y = roster.firstY + i * 8;
      const ac = String(armourClass(ch));
      const hp = String(ch.hp);
      screen.textPx(roster.col * 8, y, ch.name, i === this.member ? C.White : C.Cyan);
      screen.textPx((roster.acEndCol - ac.length + 1) * 8, y, ac, C.Green);
      screen.textPx((roster.hpEndCol - hp.length + 1) * 8, y, hp, ch.hp < ch.hpMax ? C.Yellow : C.Green);
    });

    screen.textPx(status.col * 8, status.y, this.status, C.Green);
    this.pager.lines.forEach((line, i) => screen.text(text.col, text.row + i, line, C.Green));

    if (this.pager.hasMore) this.promptLine(screen, "PRESS RETURN TO CONTINUE");
    else if (this.prompt) this.prompt.draw(screen);
    else if (this.moving) this.promptLine(screen, MOVE_HINT);
    else this.menu.draw(screen);
  }

  private promptLine(screen: Screen, words: string): void {
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, words, C.White);
  }
}
