import type { Game, GameState, Pointer } from "../core/game";
import { Rng } from "../core/rng";
import { fieldFromArea } from "../combat/setup";
import { demoParty } from "../demo/party";
import { buildTestArea } from "../demo/testArea";
import { startTestFight } from "../demo/testFight";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Character, hasClass, isCaster } from "../rules/character";
import { passTime } from "../rules/rest";
import { SAVE_VERSION, type SaveStore, type SavedGame, type Settings, defaultSettings } from "../save/saveGame";
import { EXPLORE, MENU_ROW } from "../ui/layout";
import { MenuBar } from "../ui/menu";
import { type WhoPrompt, drawRoster } from "../ui/roster";
import { TextPager } from "../ui/text";
import { Area, type AreaData, DIR_LETTERS, type Position } from "../world/area";
import { areaById } from "../world/areas";
import { drawAreaMap } from "../world/areaMap";
import { GameClock, SEARCH_MINUTES, STEP_MINUTES } from "../world/clock";
import { stepForward, turnAround, turnLeft, turnRight } from "../world/movement";
import { drawView3d } from "../world/view3d";
import { TEST_WALLS, WALL_SETS } from "../world/walls";
import { Camp, castFromMemory } from "./camp";
import { CharacterSheet } from "./sheet";

const INTRO =
  "THIS IS A TEST AREA FOR WALKING AROUND: A STREET, A SQUARE, A BRICK HALL, " +
  "TIMBER SHEDS AND A STONE KEEP. NOTHING LIVES HERE YET.\n" +
  "PICK MOVE, THEN WALK AND TURN WITH THE CURSOR KEYS OR I, J, K AND M. RETURN " +
  "GIVES THE MENU BACK. AREA SWITCHES TO THE OVERHEAD VIEW. A STEP TAKES ONE " +
  "MINUTE, OR TEN WHILE SEARCHING.\n" +
  "F ON THE MENU STARTS A PRACTICE FIGHT WHERE THE PARTY STANDS. ENCAMP RESTS, " +
  "MEMORISES SPELLS AND SAVES THE GAME.";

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
  party?: Character[];
  /** Decides the dice rolls; pass a seeded one to replay a walk in a test. */
  rng?: Rng;
  /** Called when a fight has changed the party's hit points or experience. */
  onPartyChanged?: () => void;
  /** Where games are saved from camp. Without it the camp has no SAVE. */
  saves?: SaveStore;
  /** The settings ALTER changes; a saved game brings its own. */
  settings?: Settings;
  /** A saved game to go on with: its party, place, clock and doors replace everything else. */
  restore?: SavedGame;
}

/** Walking through an area in the first-person view or the overhead view. */
export class Explore implements GameState {
  readonly name = "explore";
  readonly area: Area;
  readonly clock: GameClock;
  readonly settings: Settings;
  /** Progress flags and counters set by events; they go into a saved game. */
  readonly flags: Record<string, number>;
  private pos: Position;
  private search = false;
  private overhead = false;
  private moving = false;
  private member = 0;
  private blinkMs = 0;
  private readonly rng: Rng;
  readonly party: Character[];
  private readonly onPartyChanged: () => void;
  private readonly saves: SaveStore | undefined;
  /** A question put to the roster, such as whom a spell is for. */
  private who: WhoPrompt | undefined;
  private readonly pager = new TextPager(EXPLORE.text.cols, EXPLORE.text.rows);
  private readonly menu: MenuBar;
  /** A question that has to be answered before anything else, such as what to do about a locked door. */
  private prompt: MenuBar | undefined;

  constructor(
    private readonly game: Game,
    options: ExploreOptions = {},
  ) {
    const saved = options.restore;
    this.area = new Area(options.area ?? (saved ? areaById(saved.areaId) : undefined) ?? buildTestArea());
    this.pos = { ...this.area.data.start };
    this.rng = options.rng ?? new Rng(saved?.seed ?? Date.now());
    this.party = options.party && options.party.length > 0 ? options.party : demoParty();
    this.onPartyChanged = options.onPartyChanged ?? (() => {});
    this.saves = options.saves;
    this.settings = saved?.settings ?? options.settings ?? defaultSettings();
    this.clock = new GameClock(saved?.minutes ?? 0);
    this.flags = { ...(saved?.flags ?? {}) };
    if (saved) {
      this.party = saved.party;
      if (this.area.inBounds(saved.position.x, saved.position.y)) this.pos = { ...saved.position };
      this.search = saved.searching;
      const doors = saved.doors[this.area.data.id];
      if (doors) this.area.restoreDoors(doors);
    }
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
      { label: "CAST", visible: () => isCaster(this.party[this.member]!), action: () => this.cast() },
      { label: "AREA", action: () => this.toggleOverhead() },
      { label: "ENCAMP", action: () => this.encamp() },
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
          this.pass(SEARCH_MINUTES);
          this.pager.set("YOU LOOK AROUND AND FIND NOTHING.");
        },
      },
    ]);
    void later;
    this.pager.set(saved ? "" : INTRO);
  }

  /** Game time passes: the clock moves on and magic on the party runs down. */
  private pass(minutes: number): void {
    this.clock.advance(minutes);
    passTime(this.party, minutes);
  }

  /** The game as it stands, for saving. */
  toSave(): SavedGame {
    return {
      version: SAVE_VERSION,
      savedAt: Date.now(),
      party: JSON.parse(JSON.stringify(this.party)) as Character[],
      minutes: this.clock.minutes,
      areaId: this.area.data.id,
      position: { ...this.pos },
      searching: this.search,
      doors: { [this.area.data.id]: this.area.doorTable },
      flags: { ...this.flags },
      settings: { ...this.settings },
      seed: this.rng.seed,
    };
  }

  /** ENCAMP: the camp menu, with rest as safe as the area makes it. */
  private encamp(): void {
    this.pager.set("");
    this.moving = false;
    this.game.push(
      new Camp(this.game, {
        party: this.party,
        clock: this.clock,
        rng: this.rng,
        settings: this.settings,
        rest: this.area.data.rest,
        saves: this.saves,
        makeSave: () => this.toSave(),
        onPartyChanged: this.onPartyChanged,
        // Until areas have encounters of their own, what disturbs a rest is a practice band.
        onInterrupted: () => this.practiceFight(),
      }),
    );
  }

  /** CAST from the adventure menu: a spell from the chosen character's memory. */
  private cast(): void {
    castFromMemory(this.game, {
      caster: this.party[this.member]!,
      party: this.party,
      rng: this.rng,
      ask: (prompt) => (this.who = prompt),
      say: (text) => this.pager.set(text),
      done: this.onPartyChanged,
    });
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
    this.pass(this.search ? SEARCH_MINUTES : STEP_MINUTES);
  }

  /**
   * A practice fight on a battlefield made from the map around the party.
   * A stand-in until events bring encounters; a round takes a minute.
   */
  private practiceFight(): void {
    this.pager.set("");
    startTestFight(this.game, this.party, this.rng, {
      plan: fieldFromArea(this.area, this.pos),
      settings: this.settings,
      onDone: (_result, minutes) => {
        this.pass(minutes);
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
    if (this.who) {
      if (key === "escape") this.who = undefined;
      else this.who.handleKey(key);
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
    if (this.who) {
      this.who.click(p.x, p.y);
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
    const { picture, status, text } = EXPLORE;
    if (this.overhead) drawAreaMap(screen, picture, this.area, this.pos, this.blinkMs < BLINK_MS);
    else drawView3d(screen, picture, this.area, this.pos, WALL_SETS[this.area.data.wallSet] ?? TEST_WALLS);

    if (this.who) this.who.draw(screen);
    else drawRoster(screen, this.party, this.member);

    screen.textPx(status.col * 8, status.y, this.status, C.Green);
    this.pager.lines.forEach((line, i) => screen.text(text.col, text.row + i, line, C.Green));

    if (this.who) return;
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
