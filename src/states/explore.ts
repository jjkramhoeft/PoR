import { drawPicture } from "../art/pictures";
import type { Award } from "../combat/combat";
import { DX8, DY8, type Dir8 } from "../combat/battlefield";
import { type FieldPlan, fieldFromArea, setUpFight, wildField } from "../combat/setup";
import type { Game, GameState, Pointer } from "../core/game";
import { Rng } from "../core/rng";
import { demoParty } from "../demo/party";
import { buildTestArea } from "../demo/testArea";
import { startTestFight } from "../demo/testFight";
import { hireling } from "../events/commissions";
import { journalFlag, journalReference, journalSeen, journalText } from "../events/journal";
import { type EventHost, EventRunner, type FightResult, type FightSpec } from "../events/runner";
import type { AreaEvents, SquareEvent, Step, Trigger } from "../events/script";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Character, hasClass, isCaster } from "../rules/character";
import { type Coins, type ItemId, SHOP_STOCK, changeUp, coinCount, noCoins, partyStrength, pay } from "../rules/money";
import { SAFE_REST, passTime } from "../rules/rest";
import { SAVE_VERSION, type SaveStore, type SavedGame, type Settings, defaultSettings } from "../save/saveGame";
import { EXPLORE, FULLSCREEN, MENU_ROW } from "../ui/layout";
import { ListMenu, MenuBar } from "../ui/menu";
import { WhoPrompt, drawRoster } from "../ui/roster";
import { TextPager, wrapText } from "../ui/text";
import { Area, type AreaData, DIR_LETTERS, type Dir, type Position } from "../world/area";
import { drawAreaMap } from "../world/areaMap";
import { areaById, overlandById } from "../world/areas";
import { GameClock, SEARCH_MINUTES, STEP_MINUTES } from "../world/clock";
import { stepForward, turnAround, turnLeft, turnRight } from "../world/movement";
import {
  OVERLAND_STEP_MINUTES,
  Overland,
  type OverlandData,
  drawOverland,
  overlandSquareAt,
  wildDisturbance,
  wildStep,
} from "../world/overland";
import { drawView3d } from "../world/view3d";
import { TEST_WALLS, WALL_SETS } from "../world/walls";
import { AfterCombat } from "./afterCombat";
import { Camp, castFromMemory } from "./camp";
import { CombatScreen } from "./combat";
import { TrainingHall } from "./hall";
import { Picker } from "./picker";
import { Shop } from "./shop";
import { CharacterSheet } from "./sheet";
import { TextScreen } from "./textScreen";
import { TreasureScreen } from "./treasure";

const INTRO =
  "THIS IS A TEST AREA FOR WALKING AROUND: A STREET, A SQUARE, A BRICK HALL, " +
  "TIMBER SHEDS AND A STONE KEEP, WITH A FEW THINGS TO FIND AND TO MEET.\n" +
  "PICK MOVE, THEN WALK AND TURN WITH THE CURSOR KEYS OR I, J, K AND M. RETURN " +
  "GIVES THE MENU BACK. AREA SWITCHES TO THE OVERHEAD VIEW. A STEP TAKES ONE " +
  "MINUTE, OR TEN WHILE SEARCHING.\n" +
  "F ON THE MENU STARTS A PRACTICE FIGHT WHERE THE PARTY STANDS. ENCAMP RESTS, " +
  "MEMORISES SPELLS AND SAVES THE GAME. J OPENS THE JOURNAL.";

const MOVE_HINT = "I,J,K,M OR CURSOR KEYS, RETURN FOR MENU";
const TREK_HINT = "CURSOR KEYS OR 1-9, RETURN FOR MENU";

/** Steps on the overland map: the cursor keys, and the number pad's layout for all eight directions. [Decision] */
const TREK_KEYS: Readonly<Record<string, Dir8>> = {
  up: 0, right: 2, down: 4, left: 6,
  "8": 0, "9": 1, "6": 2, "3": 3, "2": 4, "1": 5, "4": 6, "7": 7,
  pageup: 1, pagedown: 3, end: 5, home: 7,
};
const CONTINUE = "PRESS <RETURN> OR BUTTON TO CONTINUE";
/** Half a blink of the party marker in the overhead view. */
const BLINK_MS = 250;
/** How long `A BATTLE BEGINS` stands before the combat screen opens. */
const BATTLE_MS = 700;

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
  /** Start on an overland map instead of in an area. */
  overland?: OverlandData;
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

/** A list of choices an event shows in the text window. */
interface EventList {
  menu: ListMenu;
  /** The row of the text window the list starts on. */
  row: number;
}

/**
 * Walking through an area in the first-person view or the overhead view,
 * and everything that happens on the way: the area's events run here, with
 * their text, pictures, choices, encounters, fights and treasure.
 */
export class Explore implements GameState, EventHost {
  readonly name = "explore";
  area: Area;
  readonly clock: GameClock;
  readonly settings: Settings;
  /** Progress flags and counters set by events; they go into a saved game. */
  readonly flags: Record<string, number>;
  private pos: Position;
  /** The square the party stood on before its last step, for events that send it back. */
  private prev: Position;
  private search = false;
  private overhead = false;
  private moving = false;
  private member = 0;
  private blinkMs = 0;
  readonly rng: Rng;
  party: Character[];
  private readonly onPartyChanged: () => void;
  private readonly saves: SaveStore | undefined;
  /** The overland map the party is on, when it is not in an area. */
  private wilds: Overland | undefined;
  /** Where the party was before it last changed areas. */
  private cameFrom: { areaId: string; position: Position } | undefined;
  /** Door tables of areas the party has left, by area id. */
  private readonly doors: Record<string, number[]>;
  /** A question put to the roster, such as whom a spell is for. */
  private who: WhoPrompt | undefined;
  private readonly pager = new TextPager(EXPLORE.text.cols, EXPLORE.text.rows);
  private readonly menu: MenuBar;
  /** A question that has to be answered before anything else, such as what to do about a locked door. */
  private prompt: MenuBar | undefined;

  // What an event has put on screen.
  private runner: EventRunner | undefined;
  private eventText = "";
  private eventBar: MenuBar | undefined;
  private eventList: EventList | undefined;
  private pauseDone: (() => void) | undefined;
  /** A number being typed on the command line for an event. */
  private entry: { prompt: string; typed: string; done: (n: number) => void } | undefined;
  private shown: string | null = null;
  /** Something that happens by itself after a moment, such as the combat screen opening. */
  private timer: { ms: number; then: () => void } | undefined;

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
    this.doors = { ...(saved?.doors ?? {}) };
    const wild = options.overland ?? (saved ? overlandById(saved.areaId) : undefined);
    if (wild) {
      this.wilds = new Overland(wild);
      this.pos = { ...wild.start, facing: 0 };
    }
    if (saved) {
      this.party = saved.party;
      const there = this.wilds ?? this.area;
      if (there.inBounds(saved.position.x, saved.position.y)) this.pos = { ...saved.position };
      this.search = saved.searching;
      this.cameFrom = saved.cameFrom;
      const doors = saved.doors[this.area.data.id];
      if (doors) this.area.restoreDoors(doors);
    }
    this.prev = { ...this.pos };
    this.menu = new MenuBar([
      {
        label: "MOVE",
        action: () => {
          this.moving = true;
          this.pager.set("");
        },
      },
      {
        label: "VIEW",
        action: () =>
          this.game.push(new CharacterSheet(this.game, this.party[this.member]!, { party: this.party, onChanged: this.onPartyChanged })),
      },
      { label: "CAST", visible: () => isCaster(this.party[this.member]!), action: () => this.cast() },
      // The overland map has no overhead view of its own: it is one already. [DOS] `119`
      { label: "AREA", visible: () => !this.wilds, action: () => this.toggleOverhead() },
      { label: "ENCAMP", action: () => this.encamp() },
      {
        label: "SEARCH",
        action: () => {
          this.search = !this.search;
          this.pager.set("");
        },
      },
      { label: "LOOK", action: () => this.look() },
    ]);
    this.pager.set(saved ? "" : INTRO);
    this.loadEvents();
  }

  // ---------------------------------------------------------------- queries

  get position(): Position {
    return this.pos;
  }

  get searching(): boolean {
    return this.search;
  }

  get facing(): Dir {
    return this.pos.facing;
  }

  get minutes(): number {
    return this.clock.minutes;
  }

  leader(): Character {
    return this.party[this.member] ?? this.party[0]!;
  }

  /** True while the overhead view is shown instead of the first-person view. */
  get overheadView(): boolean {
    return this.overhead;
  }

  /** The status line under the roster: facing, time, position and the search mark. On the overland map there is no facing. */
  get status(): string {
    const { x, y, facing } = this.pos;
    const where = `${this.clock} ${x},${y}${this.search ? " SEARCH" : ""}`;
    return this.wilds ? where : `${DIR_LETTERS[facing]} ${where}`;
  }

  /** True while the party is on the overland map. */
  get overland(): boolean {
    return this.wilds !== undefined;
  }

  /** What the party is in, an area or the overland map: its id, its events and how safely it rests there. */
  private get place(): { id: string; events?: AreaEvents; rest?: { quietMinutes: number; interruptChance: number; every?: number } } {
    return this.wilds?.data ?? this.area.data;
  }

  /** The text window's current lines. */
  get message(): readonly string[] {
    return this.pager.lines;
  }

  /** The picture an event is showing, if any. */
  get showing(): string | null {
    return this.shown;
  }

  /** True while an event is in progress. */
  get inEvent(): boolean {
    return this.runner?.running === true || this.timer !== undefined;
  }

  /** The command line as text, for tests. */
  get commandLine(): string {
    if (this.pager.hasMore || this.pauseDone) return CONTINUE;
    if (this.who) return this.who.prompt;
    if (this.entry) return `${this.entry.prompt} ${this.entry.typed || "0"}`;
    const bar = this.eventBar ?? this.prompt;
    if (bar) return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
    if (this.eventList) return "";
    if (this.moving) return this.wilds ? TREK_HINT : MOVE_HINT;
    return this.menu.visible.map((i) => i.label).join(" ");
  }

  /** The choices of a list an event is showing. */
  get listChoices(): string[] {
    return this.eventList?.menu.visible.map((i) => i.label) ?? [];
  }

  // ------------------------------------------------------------------- time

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
      areaId: this.place.id,
      position: { ...this.pos },
      cameFrom: this.cameFrom,
      searching: this.search,
      doors: { ...this.doors, [this.area.data.id]: this.area.doorTable },
      flags: { ...this.flags },
      settings: { ...this.settings },
      seed: this.rng.seed,
    };
  }

  // --------------------------------------------------------------- commands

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
        rest: this.place.rest,
        saves: this.saves,
        makeSave: () => this.toSave(),
        onPartyChanged: this.onPartyChanged,
        onInterrupted: () => this.restInterrupted(),
      }),
    );
  }

  /** What disturbs a rest: the area's own event for it, its random encounter, or a practice band where it has neither. */
  private restInterrupted(): void {
    const events = this.place.events;
    const event = events?.restInterrupted ?? events?.random?.event;
    if (event && this.startEvent(event)) return;
    // In the wilderness it is the monsters of that part of the map, never a lair. [FAQ 6.13.2]
    const steps = this.wilds ? wildDisturbance(this.wilds, this.pos.x, partyStrength(this.party), this.rng) : undefined;
    if (!steps || !this.startSteps(steps)) this.practiceFight();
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

  /** LOOK: ten minutes spent on the square, and whatever searching it turns up. [FAQ 7.3], [FAQ 12.3.1] */
  private look(): void {
    this.pass(SEARCH_MINUTES);
    this.pager.set("");
    const found = this.squareEvent("search");
    if (!found || !this.startEvent(found.event)) this.pager.set("YOU LOOK AROUND AND FIND NOTHING.");
  }

  /** The journal: the entries the party has been referred to so far. [Decision] */
  private openJournal(): void {
    const seen = journalSeen(this.flags);
    this.game.push(
      new Picker(this.game, {
        title: "ADVENTURER'S JOURNAL",
        empty: "NOTHING HAS BEEN ENTERED YET.",
        items: () => seen.map((e) => ({ label: `${e.tale ? "TAVERN TALE" : "JOURNAL ENTRY"} ${e.entry}` })),
        verbs: [{ label: "READ", action: (i) => this.showJournal(seen[i]!.entry, seen[i]!.tale, () => {}) }],
      }),
    );
  }

  private showJournal(entry: number, tale: boolean, done: () => void): void {
    const text = journalText(entry, tale) ?? "THE TEXT OF THIS ENTRY IS IN THE PRINTED JOURNAL.";
    const heading = `${tale ? "TAVERN TALE" : "JOURNAL ENTRY"} ${entry}`;
    const lines = [heading, "", ...wrapText(text, FULLSCREEN.text.cols)];
    this.game.push(new TextScreen(this.game, lines, { onClose: done, firstColour: C.Cyan }));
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

  /**
   * A step on the overland map, in one of eight directions. It takes
   * twelve hours. Open water, and a stretch that is not yet passable,
   * stop the party where it stands. [FAQ 6.13.2], [FAQ 7.3]
   */
  private trek(dir: Dir8): void {
    const wilds = this.wilds!;
    const x = this.pos.x + DX8[dir]!;
    const y = this.pos.y + DY8[dir]!;
    this.pager.set("");
    this.blinkMs = 0;
    if (!wilds.passable(x, y, this.flags)) return;
    this.prev = { ...this.pos };
    this.pos = { x, y, facing: this.pos.facing };
    this.pass(OVERLAND_STEP_MINUTES);
    this.arrive();
  }

  /** The battlefield for a fight where the party stands: made from the map around it, or open country. */
  private fieldHere(): FieldPlan {
    return this.wilds ? wildField(this.rng) : fieldFromArea(this.area, this.pos);
  }

  private forward(): void {
    const step = stepForward(this.area, this.pos);
    if (step.blockedBy === "locked") {
      this.askAboutLock();
      return;
    }
    if (step.blockedBy) return;
    this.prev = { ...this.pos };
    this.pos = step.pos;
    this.pass(this.search ? SEARCH_MINUTES : STEP_MINUTES);
    this.arrive();
  }

  /**
   * A practice fight on a battlefield made from the map around the party.
   * For trying fights out; a round takes a minute.
   */
  private practiceFight(): void {
    this.pager.set("");
    startTestFight(this.game, this.party, this.rng, {
      plan: this.fieldHere(),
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
      if (!this.inEvent) this.pager.set(opened);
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

  // ----------------------------------------------------------------- events

  /** Make the runner for the area's scripts and run its entry event. */
  private loadEvents(): void {
    const events = this.place.events;
    this.runner = new EventRunner(this, events?.scripts ?? {});
    if (events?.entry) this.startEvent(events.entry);
  }

  /** The event a square holds for a trigger, if any. */
  private squareEvent(on: Trigger): SquareEvent | undefined {
    const { x, y } = this.pos;
    return this.place.events?.squares?.find(
      (s) => s.on === on && x >= s.x && x <= (s.x2 ?? s.x) && y >= s.y && y <= (s.y2 ?? s.y),
    );
  }

  /** Run an event of the area. Returns false if it has none by that name. */
  startEvent(event: string, then?: () => void): boolean {
    if (!this.runner) return false;
    this.eventText = "";
    return this.runner.start(event, () => {
      this.shown = null;
      then?.();
    });
  }

  /**
   * The party has stepped onto a square: its event runs, then its search
   * event if SEARCH is on, and if the square holds nothing a random
   * encounter may come up. [C64], [FAQ 12.3.1]
   */
  private arrive(): void {
    const events = this.place.events;
    const queue: string[] = [];
    const enter = this.squareEvent("enter");
    if (enter) queue.push(enter.event);
    const search = this.search ? this.squareEvent("search") : undefined;
    if (search) queue.push(search.event);
    if (queue.length === 0 && this.wilds) {
      // On the overland map the part of the map decides what is met. [FAQ 6.13.2]
      const steps = wildStep(this.wilds, this.pos.x, partyStrength(this.party), this.rng);
      if (steps) this.startSteps(steps);
      return;
    }
    if (queue.length === 0 && events && this.randomDue()) queue.push(events.random!.event);
    const next = (): void => {
      const event = queue.shift();
      if (event && this.party.some((ch) => ch.status === "okay")) this.startEvent(event, next);
    };
    next();
  }

  /** Whether a random encounter comes up at this step: the area's chance, greater while searching, until its quota is met. [FAQ 6] */
  private randomDue(): boolean {
    const random = this.place.events?.random;
    if (!random) return false;
    if (random.counter && random.quota !== undefined && (this.flags[random.counter] ?? 0) >= random.quota) return false;
    const chance = random.chance + (this.search ? (random.searching ?? 0) : 0);
    return this.rng.int(1, random.outOf) <= chance;
  }

  /** Run steps made up on the spot, such as an encounter in the wilderness. */
  private startSteps(steps: Step[]): boolean {
    if (!this.runner) return false;
    this.eventText = "";
    return this.runner.startSteps(steps, () => (this.shown = null));
  }

  // What follows is the event runner's side of the screen: `EventHost`.

  say(text: string, clear: boolean): void {
    this.eventText = clear || !this.eventText ? text : `${this.eventText}\n${text}`;
    this.pager.set(this.eventText);
  }

  pause(done: () => void): void {
    this.pauseDone = done;
  }

  picture(name: string | null): void {
    this.shown = name;
  }

  choose(prompt: string | undefined, labels: string[], vertical: boolean, done: (index: number) => void): void {
    const pick = (i: number) => () => {
      this.eventBar = undefined;
      this.eventList = undefined;
      done(i);
    };
    const items = labels.map((label, i) => ({ label, action: pick(i) }));
    if (!vertical) {
      this.eventBar = new MenuBar(items, prompt ?? "");
      return;
    }
    // A list goes into the text window, under its question.
    this.eventText = prompt ?? "";
    this.pager.set(this.eventText);
    this.eventList = { menu: new ListMenu(items), row: this.eventText ? this.pager.lines.length : 0 };
  }

  fight(spec: FightSpec, done: (result: FightResult) => void): void {
    if (spec.monsters.length === 0) {
      done("won");
      return;
    }
    // The words are typed under the view before the combat screen opens. [C64]
    this.say("A BATTLE BEGINS", true);
    this.timer = { ms: BATTLE_MS, then: () => this.openFight(spec, done) };
  }

  private openFight(spec: FightSpec, done: (result: FightResult) => void): void {
    const { x, y } = this.pos;
    const combat = setUpFight(this.fieldHere(), this.party, spec.monsters, this.rng, {
      surprised: spec.surprised,
      distance: spec.distance,
      morale: spec.morale,
      indoors: !this.wilds && this.area.indoor(x, y),
      loot: { coins: spec.coins, items: spec.items },
    });
    this.game.push(
      new CombatScreen(this.game, combat, {
        settings: this.settings,
        onEnd: (result, award) => {
          this.pass(combat.minutes);
          this.onPartyChanged();
          this.shown = null;
          this.say("", true);
          if (result === "fled") {
            this.game.pop();
            done("fled");
            return;
          }
          this.game.replace(
            new AfterCombat(this.game, result, award, () => {
              if (result === "lost") {
                done("lost");
                this.gameOver();
                return;
              }
              this.game.pop();
              this.treasure(award.loot.coins, award.loot.items, () => done("won"));
            }),
          );
        },
      }),
    );
  }

  treasure(coins: Coins, items: ItemId[], done: () => void): void {
    if (coinCount(coins) === 0 && items.length === 0) {
      done();
      return;
    }
    this.game.push(
      new TreasureScreen(this.game, this.party, coins, items, () => {
        this.onPartyChanged();
        done();
      }),
    );
  }

  /** A shop, a temple, a training hall or the room of an inn: its own screen, and back here when it is left. */
  service(step: Extract<Step, { do: "shop" | "temple" | "training" | "inn" }>, done: () => void): void {
    const { party, rng } = this;
    const onChanged = this.onPartyChanged;
    const onClose = () => {
      onChanged();
      done();
    };
    if (step.do === "shop") this.game.push(new Shop(this.game, { party, rng, stock: SHOP_STOCK[step.stock], onClose, onChanged }));
    else if (step.do === "temple") this.game.push(new Shop(this.game, { party, rng, onClose, onChanged }));
    else if (step.do === "training") {
      const hirelings = (step.hirelings ?? []).map(hireling).filter((make) => make !== undefined);
      this.game.push(new TrainingHall(this.game, { party, rng, classes: step.classes, hirelings, onClose, onChanged }));
    } else {
      // An inn is the one safe place to rest in town: the camp, with nothing to disturb it. [FAQ 6.2.2]
      this.game.push(
        new Camp(this.game, {
          party,
          clock: this.clock,
          rng,
          settings: this.settings,
          rest: SAFE_REST,
          saves: this.saves,
          makeSave: () => this.toSave(),
          onPartyChanged: onChanged,
          onClose,
        }),
      );
    }
  }

  /** `WHO WILL PAY?`, answered from the roster. [C64] `inn-who-pays.png` One who cannot pay pays nothing. */
  whoPays(gold: number, done: (paid: boolean) => void): void {
    this.who = new WhoPrompt("WHO WILL PAY?", this.party, ["EXIT"], (pick) => {
      this.who = undefined;
      if (typeof pick === "string" || !pay(pick, gold)) {
        done(false);
        return;
      }
      changeUp(pick);
      this.onPartyChanged();
      done(true);
    });
  }

  amount(prompt: string, done: (n: number) => void): void {
    this.entry = { prompt, typed: "", done };
  }

  journal(entry: number, tale: boolean, done: () => void): void {
    this.flags[journalFlag(entry, tale)] = 1;
    this.say(journalReference(entry, tale), false);
    // With the text at hand the entry is shown as a page; without, the player is sent to the booklet.
    if (journalText(entry, tale)) this.pause(() => this.showJournal(entry, tale, done));
    else this.pause(done);
  }

  /**
   * Put the party on another square, in this place or another: an area or
   * an overland map, by id. Going into a lair forgets what was done there
   * before, so its monsters and treasure are back. [FAQ 6.14]
   */
  travel(area: string | undefined, x: number, y: number, facing: Dir | undefined): void {
    if (area && area !== this.place.id) {
      const wild = overlandById(area);
      const data = wild ? undefined : areaById(area);
      if (!wild && !data) return;
      this.cameFrom = { areaId: this.place.id, position: { ...this.pos } };
      if (!this.wilds) this.doors[this.area.data.id] = this.area.doorTable;
      this.overhead = false;
      if (wild) this.wilds = new Overland(wild);
      else {
        this.wilds = undefined;
        this.area = new Area(data!);
        const doors = this.doors[area];
        if (doors) this.area.restoreDoors(doors);
        if (data!.lair) {
          for (const flag of Object.keys(this.flags)) if (flag.startsWith(`${area}.`)) delete this.flags[flag];
        }
      }
      this.runner = new EventRunner(this, this.place.events?.scripts ?? {});
    }
    if (!(this.wilds ?? this.area).inBounds(x, y)) return;
    this.pos = { x, y, facing: facing ?? this.pos.facing };
    this.prev = { ...this.pos };
  }

  returnToPlace(): void {
    const back = this.cameFrom;
    if (back) this.travel(back.areaId, back.position.x, back.position.y, back.position.facing);
  }

  back(): void {
    this.pos = { ...this.prev, facing: this.pos.facing };
  }

  changed(): void {
    this.onPartyChanged();
  }

  /** Nobody is left standing: the end of the party, then back to the start screen. */
  destroyed(): void {
    const award: Award = { total: 0, share: 0, gains: new Map(), loot: { coins: noCoins(), items: [] } };
    this.game.push(new AfterCombat(this.game, "lost", award, () => this.gameOver()));
  }

  private gameOver(): void {
    while (this.game.depth > 1) this.game.pop();
  }

  // ------------------------------------------------------------------ input

  private answerPause(): void {
    const done = this.pauseDone;
    this.pauseDone = undefined;
    done?.();
  }

  onKey(key: string): void {
    if (this.timer) return;
    // A waiting page of text takes Return and Space before anything else.
    if (this.pager.hasMore) {
      if (key === "enter" || key === "space") this.pager.next();
      else if (key === "escape" && !this.inEvent) this.game.pop();
      return;
    }
    if (this.who) {
      if (key === "escape") this.who = undefined;
      else this.who.handleKey(key);
      return;
    }
    if (this.pauseDone) {
      if (key === "enter" || key === "space") this.answerPause();
      return;
    }
    if (this.entry) {
      const entry = this.entry;
      if (/^[0-9]$/.test(key) && entry.typed.length < 6) entry.typed += key;
      else if (key === "backspace") entry.typed = entry.typed.slice(0, -1);
      else if (key === "enter" || key === "escape") {
        this.entry = undefined;
        entry.done(key === "enter" ? Number(entry.typed || "0") : 0);
      }
      return;
    }
    if (this.eventBar) {
      this.eventBar.handleKey(key);
      return;
    }
    if (this.eventList) {
      this.eventList.menu.handleKey(key);
      return;
    }
    if (this.prompt) {
      if (key === "escape") this.dismissPrompt();
      else this.prompt.handleKey(key);
      return;
    }
    if (this.moving) {
      if (this.wilds) {
        const dir = TREK_KEYS[key];
        if (dir !== undefined) this.trek(dir);
        else if (key === "enter" || key === "escape") this.moving = false;
        return;
      }
      const move = MOVE_KEYS[key];
      if (move) this.move(move);
      else if (key === "enter" || key === "escape") this.moving = false;
      return;
    }
    if (key === "escape") this.game.pop();
    else if (key === "F") this.practiceFight();
    // J is not a word of the adventure menu, so it is free for the journal. [Decision]
    else if (key === "J") this.openJournal();
    else if (key === "up") this.member = (this.member + this.party.length - 1) % this.party.length;
    else if (key === "down") this.member = (this.member + 1) % this.party.length;
    else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.timer) return;
    if (this.pager.hasMore) {
      this.pager.next();
      return;
    }
    if (this.who) {
      this.who.click(p.x, p.y);
      return;
    }
    if (this.pauseDone) {
      this.answerPause();
      return;
    }
    if (this.eventBar) {
      if (p.row === MENU_ROW) this.eventBar.click(p.col);
      return;
    }
    if (this.eventList) {
      const { text } = EXPLORE;
      this.eventList.menu.click(p.col, p.row, text.col, text.row + this.eventList.row);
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
    if (this.wilds && vx >= 0 && vy >= 0 && vx < picture.w && vy < picture.h) {
      // On the overland map a click on a square next to the party steps onto it.
      const at = overlandSquareAt(picture, this.pos, p.x, p.y);
      const dx = at ? at.x - this.pos.x : 0;
      const dy = at ? at.y - this.pos.y : 0;
      if (at && Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx !== 0 || dy !== 0)) {
        const dir = ([0, 1, 2, 3, 4, 5, 6, 7] as Dir8[]).find((d) => DX8[d] === dx && DY8[d] === dy);
        if (dir !== undefined) this.trek(dir);
      }
      return;
    }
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
    if (!this.timer) return;
    this.timer.ms -= dtMs;
    if (this.timer.ms > 0) return;
    const { then } = this.timer;
    this.timer = undefined;
    then();
  }

  // ---------------------------------------------------------------- drawing

  draw(screen: Screen): void {
    screen.clear(EXPLORE.background);
    drawFrame(screen, EXPLORE.lines);
    const { picture, status, text } = EXPLORE;
    const pictured = this.shown !== null && drawPicture(screen, picture, this.shown);
    if (!pictured) {
      if (this.wilds) drawOverland(screen, picture, this.wilds, this.pos, this.blinkMs < BLINK_MS);
      else if (this.overhead) drawAreaMap(screen, picture, this.area, this.pos, this.blinkMs < BLINK_MS);
      else drawView3d(screen, picture, this.area, this.pos, WALL_SETS[this.area.data.wallSet] ?? TEST_WALLS);
    }

    if (this.who) this.who.draw(screen);
    else drawRoster(screen, this.party, this.member);

    screen.textPx(status.col * 8, status.y, this.status, C.Green);
    this.pager.lines.forEach((line, i) => screen.text(text.col, text.row + i, line, C.Green));
    if (this.eventList && !this.pager.hasMore) this.eventList.menu.draw(screen, text.col, text.row + this.eventList.row);

    if (this.who) return;
    if (this.pager.hasMore || this.pauseDone) this.promptLine(screen, CONTINUE);
    else if (this.entry) this.promptLine(screen, this.commandLine);
    else if (this.eventBar) this.eventBar.draw(screen);
    else if (this.eventList || this.timer) this.promptLine(screen, "");
    else if (this.prompt) this.prompt.draw(screen);
    else if (this.moving) this.promptLine(screen, this.wilds ? TREK_HINT : MOVE_HINT);
    else this.menu.draw(screen);
  }

  private promptLine(screen: Screen, words: string): void {
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, words, C.White);
  }
}
