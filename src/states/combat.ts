import { iconColours, iconSprite, mirrored } from "../art/icons";
import { monsterIcon } from "../art/monsterIcons";
import { DX8, DY8, type Dir8, type Point, adjacent, distance2 } from "../combat/battlefield";
import type { Award, Combat, CombatEvent, CombatResult } from "../combat/combat";
import type { Combatant } from "../combat/combatant";
import { monsterAct } from "../combat/monsterTurn";
import type { Game, GameState, Pointer } from "../core/game";
import { drawSkullTile, drawWallTile } from "../demo/art";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { COMBAT, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";
import { wrapText } from "../ui/text";
import { CharacterSheet } from "./sheet";

const HALF = Math.floor(COMBAT.tilesAcross / 2);

/** Step keys: the cursor keys, and the number pad's layout for all eight directions. [Decision] */
const STEP_KEYS: Readonly<Record<string, Dir8>> = {
  up: 0, right: 2, down: 4, left: 6,
  "8": 0, "9": 1, "6": 2, "3": 3, "2": 4, "1": 5, "4": 6, "7": 7,
  pageup: 1, pagedown: 3, end: 5, home: 7,
};

/**
 * Game speed runs from 0 to 9 and a higher number is slower; 2 is where the
 * game starts. At 9 a message stays about 3.8 seconds. [C64]
 */
const SLOWEST = 9;
const DEFAULT_SPEED = 2;
/** How long a message stays up at a speed setting, in milliseconds. */
function messageMs(speed: number): number {
  return 250 + 395 * speed;
}
/** Pause after a monster's step, as a share of a message's time. */
const STEP_SHARE = 0.25;

interface Line {
  text: string;
  colour: number;
}

/** Something shown for a moment before the fight goes on. */
interface Beat {
  /** Whose name and figures head the panel. */
  who?: Combatant;
  lines: Line[];
  ms: number;
  /** A figure that goes down as the beat starts; a skull marks its tile while the beat lasts. */
  falls?: Combatant;
  /** Words on the command line meanwhile, such as a monster's `GUARDING`. */
  status?: string;
}

type Mode = "show" | "menu" | "move" | "aim" | "manual" | "done" | "speed" | "ask" | "over";

export interface CombatScreenOptions {
  /** Called once the fight is over and its last message has been read. */
  onEnd: (result: CombatResult, award: Award) => void;
  /**
   * If given, Escape on the combat menu abandons the fight and calls this.
   * For practice fights; a real fight is left by fleeing.
   */
  onLeave?: () => void;
}

function nameColour(c: Combatant): number {
  return c.side === "party" ? C.Cyan : C.Yellow;
}

const plain = (text: string): Line => ({ text, colour: C.Green });
const named = (c: Combatant): Line => ({ text: c.name, colour: nameColour(c) });

/** The lines the panel shows for an event, as the C64 words them. [C64] */
export function describeEvent(event: CombatEvent): Line[] {
  switch (event.type) {
    case "attack": {
      const { attacker, defender, kind, hit, damage } = event;
      const lines = [named(attacker)];
      if (kind === "helpless") {
        lines.push(plain("SLAYS HELPLESS"), named(defender), plain("WITH ONE CRUEL"), plain("BLOW"));
      } else {
        if (kind === "backstab") lines.push(plain("-BACKSTABS-"));
        else lines.push(plain("ATTACKS"));
        lines.push(named(defender));
        if (kind === "behind") lines.push(plain("(FROM BEHIND)"));
        if (!hit) lines.push(plain("AND MISSES..."));
        // There is no singular: one point is "POINTS" too.
        else lines.push(plain(`AND HITS FOR ${damage}`), plain("POINTS OF DAMAGE"));
      }
      // A blow that fells its target tells so in the same block. [C64]
      if (event.outcome !== "none") lines.push(...describeFall(event));
      return lines;
    }
    case "sweep":
      return [named(event.who), plain("SWEEPS")];
    case "bleed":
      return event.died ? [named(event.who), plain("DIES")] : [];
    default:
      return [];
  }
}

/** What follows a blow that fells its target. */
function describeFall(event: Extract<CombatEvent, { type: "attack" }>): Line[] {
  const { defender, outcome } = event;
  if (outcome === "killed") return [named(defender), plain("IS KILLED")];
  if (outcome === "dying") return [named(defender), plain("GOES DOWN"), plain("AND IS DYING")];
  return [named(defender), plain("GOES DOWN")];
}

/**
 * A fight on screen: the 7x7 window on the battlefield, the panel with the
 * acting figure's name, hit points and armour class and the messages, and
 * the command line. The rules are the `Combat` engine's; this class takes
 * the player's commands, lets the monsters move and tells what happened.
 */
export class CombatScreen implements GameState {
  readonly name = "combat";
  private mode: Mode = "show";
  private started = false;
  /** The tile at the middle of the map window. */
  private centre: Point = { x: 0, y: 0 };
  /** Whose figures head the panel. */
  private subject: Combatant | undefined;
  private lines: Line[] = [];
  private beats: Beat[] = [];
  private beat: Beat | undefined;
  private after: (() => void) | undefined;
  /** The party member whose turn it is. */
  private acting: Combatant | undefined;
  private cursor: Point = { x: 0, y: 0 };
  private targets: Combatant[] = [];
  private speed = DEFAULT_SPEED;
  /** A yes-or-no question on the command line. */
  private question: MenuBar | undefined;
  /** Figures drawn on the map. A felled one stays until its fall is told. */
  private readonly onMap = new Set<Combatant>();
  private readonly facesLeft = new Map<Combatant, boolean>();

  private readonly menu: MenuBar;
  private readonly aimMenu: MenuBar;
  private readonly doneMenu: MenuBar;
  private readonly speedMenu: MenuBar;

  constructor(
    private readonly game: Game,
    readonly combat: Combat,
    private readonly options: CombatScreenOptions,
  ) {
    const me = () => this.acting!;
    this.menu = new MenuBar([
      { label: "MOVE", action: () => this.enterMove() },
      {
        label: "VIEW",
        visible: () => me().character !== undefined,
        action: () => this.game.push(new CharacterSheet(this.game, me().character!, { combat: true })),
      },
      { label: "AIM", action: () => this.enterAim() },
      { label: "DONE", action: () => this.setMode("done") },
    ]);
    this.aimMenu = new MenuBar([
      { label: "NEXT", action: () => this.cycleTarget(1) },
      { label: "PREV", action: () => this.cycleTarget(-1) },
      { label: "MANUAL", action: () => this.setMode("manual") },
      { label: "TARGET", visible: () => this.canTarget(), action: () => this.attackTarget() },
      { label: "EXIT", action: () => this.backToMenu() },
    ]);
    this.doneMenu = new MenuBar([
      { label: "GUARD", action: () => this.endTurn(() => this.combat.guard(me())) },
      { label: "DELAY", action: () => this.endTurn(() => this.combat.delay(me())) },
      { label: "QUIT", action: () => this.endTurn(() => this.combat.quit(me())) },
      {
        label: "BANDAGE",
        visible: () => this.combat.someoneDying,
        action: () => this.endTurn(() => this.combat.bandage(me())),
      },
      { label: "SPEED", action: () => this.setMode("speed") },
      { label: "EXIT", action: () => this.backToMenu() },
    ]);
    this.speedMenu = new MenuBar([
      { label: "SLOWER", action: () => this.setSpeed(this.speed + 1) },
      { label: "FASTER", action: () => this.setSpeed(this.speed - 1) },
      { label: "EXIT", action: () => this.setMode("done") },
    ]);
    this.setSpeed(DEFAULT_SPEED);
    for (const c of combat.combatants) {
      if (c.state === "active") this.onMap.add(c);
      this.facesLeft.set(c, DX8[c.facing]! < 0);
    }
    const first = combat.side("party").find((c) => c.state === "active") ?? combat.combatants[0];
    if (first) this.centre = { x: first.x, y: first.y };
  }

  // ------------------------------------------------------------ for tests

  /** What the screen is waiting for. */
  get waitingFor(): Mode {
    return this.mode;
  }

  /** The party member being commanded, if it is the player's move. */
  get actor(): Combatant | undefined {
    return this.mode === "show" || this.mode === "over" ? undefined : this.acting;
  }

  /** Whose name and figures head the panel. */
  get shown(): Combatant | undefined {
    return this.mode === "show" ? (this.beat?.who ?? this.subject) : this.subject;
  }

  /** The message lines on the panel. */
  get message(): readonly string[] {
    return this.lines.map((l) => l.text);
  }

  /** The command line as text. */
  get commandLine(): string {
    if (this.mode === "show") return this.beat?.status ?? "";
    if (this.mode === "move") return moveLine(this.acting);
    if (this.mode === "manual") return "PRESS BUTTON TO TARGET";
    const bar = this.bar();
    if (!bar) return "";
    return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
  }

  private setSpeed(speed: number): void {
    this.speed = Math.min(SLOWEST, Math.max(0, speed));
    this.speedMenu.prompt = `GAMESPEED (${this.speed}) :`;
  }

  // ------------------------------------------------------------------ flow

  onEnter(): void {
    if (this.started) return;
    this.started = true;
    this.nextTurn();
  }

  private setMode(mode: Mode): void {
    this.mode = mode;
  }

  /** Queue what the engine reported, then carry on with `then` once it has been shown. */
  private show(events: CombatEvent[], then: () => void): void {
    for (const event of events) {
      const lines = describeEvent(event);
      const who = event.type === "attack" ? event.attacker : this.subject;
      const falls = event.type === "attack" && event.outcome !== "none" ? event.defender : undefined;
      if (lines.length > 0) this.beats.push({ who, lines, ms: 1, falls });
      // A monster that ends its turn on guard says so on the command line; a player's GUARD says nothing. [C64]
      if (event.type === "guard" && event.who.side === "monsters") {
        this.beats.push({ who: event.who, lines: [], ms: STEP_SHARE, status: "GUARDING" });
      }
    }
    this.after = then;
    this.mode = "show";
    if (!this.beat) this.nextBeat();
  }

  private nextBeat(): void {
    this.beat = this.beats.shift();
    if (this.beat) {
      if (this.beat.falls) this.onMap.delete(this.beat.falls);
      this.lines = this.beat.lines;
      this.beat.ms *= messageMs(this.speed);
      return;
    }
    const then = this.after;
    this.after = undefined;
    then?.();
  }

  /** Hand the turn to whoever is next, or close the fight. */
  private nextTurn(): void {
    const who = this.combat.next();
    this.show(this.combat.drain(), () => {
      if (!who) {
        if (this.combat.result === "won") this.askToContinue();
        else this.finish();
        return;
      }
      this.subject = who;
      this.lines = [];
      this.follow(who);
      if (who.side === "party") {
        this.acting = who;
        this.menu.select(this.menu.items[0]!);
        this.mode = "menu";
      } else {
        this.acting = undefined;
        this.monsterStep(who);
      }
    });
  }

  private monsterStep(c: Combatant): void {
    const move = monsterAct(this.combat, c);
    this.noteFacing();
    this.follow(c);
    const events = this.combat.drain();
    if (move === "moved") this.beats.push({ who: c, lines: [], ms: STEP_SHARE, status: moveLine(c) });
    this.show(events, () => (move === "done" ? this.nextTurn() : this.monsterStep(c)));
  }

  /** After a command of the player's: show what came of it and see whose move it is. */
  private resolve(stay: Mode): void {
    const c = this.acting!;
    this.noteFacing();
    this.follow(c);
    this.show(this.combat.drain(), () => {
      if (this.combat.result || c.state !== "active" || c.initiative <= 0) {
        this.nextTurn();
        return;
      }
      this.subject = c;
      this.follow(c);
      this.mode = stay;
      if (stay !== "move" || c.moveLeft >= 2) return;
      // Out of movement: the turn ends by itself, unless someone is in reach of a blow. [C64]
      const inReach = c.attacksLeft > 0 && this.combat.enemiesOf(c).some((e) => adjacent(c, e));
      if (inReach) this.backToMenu();
      else this.endTurn(() => this.combat.quit(c));
    });
  }

  /** Ask a yes-or-no question on the command line; NO is highlighted first. [C64] */
  private ask(prompt: string, yes: () => void, no: () => void): void {
    const answer = (then: () => void) => () => {
      this.question = undefined;
      then();
    };
    this.question = new MenuBar([{ label: "YES", action: answer(yes) }, { label: "NO", action: answer(no) }], prompt);
    this.question.select(this.question.items[1]!);
    this.mode = "ask";
  }

  /** No hostile monster is left when the round ends: fight on, or call it won. [C64] */
  private askToContinue(): void {
    this.lines = [];
    this.ask(
      "CONTINUE BATTLE :",
      () => {
        this.combat.resume();
        this.nextTurn();
      },
      () => this.finish(),
    );
  }

  private endTurn(command: () => unknown): void {
    command();
    const events = this.combat.drain();
    this.show(events, () => this.nextTurn());
  }

  private finish(): void {
    this.mode = "over";
    const result = this.combat.result ?? "lost";
    const award = this.combat.settle();
    this.show(this.combat.drain(), () => {
      this.mode = "over";
      this.options.onEnd(result, award);
    });
  }

  private follow(at: Point): void {
    this.centre = { x: at.x, y: at.y };
  }

  private noteFacing(): void {
    for (const c of this.combat.combatants) {
      const dx = DX8[c.facing]!;
      if (dx !== 0) this.facesLeft.set(c, dx < 0);
    }
  }

  // -------------------------------------------------------------- commands

  private backToMenu(): void {
    this.subject = this.acting;
    this.lines = [];
    if (this.acting) this.follow(this.acting);
    this.mode = "menu";
  }

  private enterMove(): void {
    this.lines = [];
    this.mode = "move";
  }

  private stepTo(dir: Dir8): void {
    const c = this.acting!;
    const result = this.combat.step(c, dir);
    if (result === "moved" || result === "attacked") this.resolve("move");
    else if (result === "ally" && c.attacksLeft > 0) {
      const ally = this.combat.at(c.x + DX8[dir]!, c.y + DY8[dir]!)!;
      this.ask(
        "ATTACK ALLY:",
        () => {
          this.combat.attack(c, ally, true);
          this.resolve("move");
        },
        () => (this.mode = "move"),
      );
    }
  }

  /** Everyone else on the field, nearest first, friend and foe alike, and the aimer last. [C64] */
  private aimList(): Combatant[] {
    const c = this.acting!;
    const others = this.combat.combatants.filter((o) => o !== c && o.state === "active");
    return [...others.sort((a, b) => distance2(c, a) - distance2(c, b)), c];
  }

  private enterAim(): void {
    this.targets = this.aimList();
    this.aimMenu.select(this.aimMenu.items[0]!);
    const first = this.targets[0];
    this.cursor = first ? { x: first.x, y: first.y } : { x: this.acting!.x, y: this.acting!.y };
    this.mode = "aim";
    this.aimAt(this.cursor);
  }

  /** Put the aiming box on a tile and show who stands there. */
  private aimAt(at: Point): void {
    this.cursor = { x: at.x, y: at.y };
    this.follow(at);
    this.subject = this.combat.at(at.x, at.y);
    this.lines = [];
  }

  private cycleTarget(delta: number): void {
    if (this.targets.length === 0) return;
    const at = this.targets.findIndex((t) => t.x === this.cursor.x && t.y === this.cursor.y);
    const next = this.targets[(at + delta + this.targets.length) % this.targets.length]!;
    this.aimAt(next);
  }

  private targetUnderCursor(): Combatant | undefined {
    const c = this.acting!;
    const target = this.combat.at(this.cursor.x, this.cursor.y);
    return target && target.side !== c.side ? target : undefined;
  }

  /** True if the aimed-at tile holds an enemy within reach of a blow. */
  private canTarget(): boolean {
    const c = this.acting!;
    const target = this.targetUnderCursor();
    return target !== undefined && c.attacksLeft > 0 && adjacent(c, target);
  }

  private attackTarget(): void {
    const target = this.targetUnderCursor();
    if (!target || !this.combat.attack(this.acting!, target)) return;
    this.resolve("menu");
  }

  private moveCursor(dir: Dir8): void {
    const x = this.cursor.x + DX8[dir]!;
    const y = this.cursor.y + DY8[dir]!;
    if (this.combat.field.inBounds(x, y)) this.aimAt({ x, y });
  }

  // ----------------------------------------------------------------- input

  private bar(): MenuBar | undefined {
    if (this.mode === "menu") return this.menu;
    if (this.mode === "aim") return this.aimMenu;
    if (this.mode === "done") return this.doneMenu;
    if (this.mode === "speed") return this.speedMenu;
    if (this.mode === "ask") return this.question;
    return undefined;
  }

  onKey(key: string): void {
    if (key === "escape" && this.options.onLeave && (this.mode === "show" || this.mode === "menu")) {
      this.options.onLeave();
      return;
    }
    switch (this.mode) {
      case "show":
        // Any key hurries the message along.
        if (this.beat) this.beat.ms = 0;
        return;
      case "over":
        return;
      case "move": {
        const dir = STEP_KEYS[key];
        if (dir !== undefined) this.stepTo(dir);
        else if (key === "enter" || key === "escape" || key === "space") this.backToMenu();
        return;
      }
      case "manual": {
        const dir = STEP_KEYS[key];
        if (dir !== undefined) this.moveCursor(dir);
        else if (key === "enter" || key === "space") {
          if (this.canTarget()) this.attackTarget();
          else this.mode = "aim";
        } else if (key === "escape") this.mode = "aim";
        return;
      }
      case "menu":
        this.menu.handleKey(key);
        return;
      case "ask":
        // Escape answers NO.
        if (key === "escape") this.question?.hotkey("N");
        else this.question?.handleKey(key);
        return;
      default:
        if (key === "escape") {
          if (this.mode === "speed") this.mode = "done";
          else this.backToMenu();
        } else this.bar()?.handleKey(key);
    }
  }

  onPointer(p: Pointer): void {
    if (this.mode === "show") {
      if (this.beat) this.beat.ms = 0;
      return;
    }
    const { map, tile } = COMBAT;
    const inMap = p.x >= map.x && p.y >= map.y && p.x < map.x + map.w && p.y < map.y + map.h;
    const tx = this.centre.x - HALF + Math.floor((p.x - map.x) / tile);
    const ty = this.centre.y - HALF + Math.floor((p.y - map.y) / tile);
    if (this.mode === "move") {
      const c = this.acting!;
      // A click on a tile next to the figure steps onto it; any other click ends moving.
      const dir = inMap ? stepBetween(c, { x: tx, y: ty }) : undefined;
      if (dir !== undefined) this.stepTo(dir);
      else this.backToMenu();
      return;
    }
    if (this.mode === "manual") {
      if (inMap && this.combat.field.inBounds(tx, ty)) {
        this.aimAt({ x: tx, y: ty });
        if (this.canTarget()) this.attackTarget();
      } else this.mode = "aim";
      return;
    }
    if (p.row !== MENU_ROW) return;
    const bar = this.bar();
    if (!bar) return;
    bar.click(p.col);
  }

  update(dtMs: number): void {
    if (this.mode !== "show" || !this.beat) return;
    this.beat.ms -= dtMs;
    // Beats that have run out are passed in one go, so a hurried fight does not crawl.
    for (let i = 0; i < 1000 && this.mode === "show" && this.beat && this.beat.ms <= 0; i++) this.nextBeat();
  }

  // --------------------------------------------------------------- drawing

  draw(screen: Screen): void {
    const { map, tile, info } = COMBAT;
    screen.clear(COMBAT.background);
    drawFrame(screen, COMBAT.lines);

    const field = this.combat.field;
    const x0 = this.centre.x - HALF;
    const y0 = this.centre.y - HALF;
    const inView = (p: Point) => Math.abs(p.x - this.centre.x) <= HALF && Math.abs(p.y - this.centre.y) <= HALF;
    for (let vy = 0; vy < COMBAT.tilesAcross; vy++) {
      for (let vx = 0; vx < COMBAT.tilesAcross; vx++) {
        const px = map.x + vx * tile;
        const py = map.y + vy * tile;
        if (!field.inBounds(x0 + vx, y0 + vy)) screen.fillRect(px, py, tile, tile, C.Black);
        else if (field.isWall(x0 + vx, y0 + vy)) drawWallTile(screen, px, py, tile);
      }
    }
    // A skull marks the tile of someone going down while that is being told; then the tile is bare. [C64]
    const fallen = this.mode === "show" ? this.beat?.falls : undefined;
    if (fallen && inView(fallen)) drawSkullTile(screen, map.x + (fallen.x - x0) * tile, map.y + (fallen.y - y0) * tile);
    const striker = this.mode === "show" && this.beat && this.beat.lines.length > 0 ? this.beat.who : undefined;
    const boxed = this.boxedTile();
    for (const c of this.onMap) {
      if (!inView(c)) continue;
      const px = map.x + (c.x - x0) * tile;
      const py = map.y + (c.y - y0) * tile;
      this.drawFigure(screen, c, px, py, c === striker);
    }
    // The box is left off while the figure strikes. [C64]
    if (boxed && inView(boxed) && boxed !== striker) {
      const px = map.x + (boxed.x - x0) * tile;
      const py = map.y + (boxed.y - y0) * tile;
      // The box is two pixels thick. [C64]
      screen.strokeRect(px, py, tile, tile, C.Black);
      screen.strokeRect(px + 1, py + 1, tile - 2, tile - 2, C.Black);
    }

    const who = this.shown;
    if (who) {
      screen.text(info.col, info.nameRow, who.name, nameColour(who));
      screen.text(info.col, info.hpRow, "HIT POINTS", C.Green);
      screen.text(info.col + 11, info.hpRow, String(who.hp), who.hp < who.hpMax ? C.Yellow : C.Green);
      screen.text(info.col, info.acRow, `AC ${who.ac}`, C.Green);
      if (who.weapon) screen.text(info.col, info.weaponRow, who.weapon, C.Green);
    }
    let row = info.messageRow;
    for (const line of this.lines) {
      for (const part of wrapText(line.text, info.cols)) screen.text(info.col, row++, part, line.colour);
    }

    screen.fillRect(0, MENU_ROW * 8, 320, 8, COMBAT.background);
    const bar = this.bar();
    if (bar) bar.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green, background: COMBAT.background });
    else screen.text(0, MENU_ROW, this.commandLine, C.Green);
  }

  /** The tile with the box round it: the aiming cursor, or whoever is acting. */
  private boxedTile(): Point | undefined {
    if (this.mode === "aim" || this.mode === "manual") return this.cursor;
    if (this.mode === "over") return undefined;
    const who = this.mode === "show" ? (this.beat?.who ?? this.subject) : this.subject;
    return who && this.onMap.has(who) ? who : undefined;
  }

  private drawFigure(screen: Screen, c: Combatant, x: number, y: number, striking: boolean): void {
    const pose = striking ? "action" : "ready";
    const left = this.facesLeft.get(c) ?? false;
    if (c.character) {
      const sprite = iconSprite(c.character.icon, pose);
      screen.blit(left ? mirrored(sprite) : sprite, x, y, iconColours(c.character.icon));
    } else {
      const icon = monsterIcon(c.monster?.icon ?? "");
      const sprite = iconSprite(icon.look, pose);
      screen.blit(left ? mirrored(sprite) : sprite, x, y, iconColours(icon.look, icon.skin));
    }
  }
}

/** The command line while a figure moves; halves of a square are dropped. [C64] */
function moveLine(c: Combatant | undefined): string {
  return `MOVE/ATTACK, MOVE LEFT = ${Math.floor((c?.moveLeft ?? 0) / 2)}`;
}

/** The direction of a tile next to a figure, or undefined if it is not next to it. */
function stepBetween(from: Point, to: Point): Dir8 | undefined {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (dx === 0 && dy === 0)) return undefined;
  const table: Dir8[][] = [
    [7, 0, 1],
    [6, 0, 2],
    [5, 4, 3],
  ];
  return table[dy + 1]![dx + 1];
}
