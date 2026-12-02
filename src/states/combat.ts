import { iconColours, iconSprite, mirrored } from "../art/icons";
import { monsterIcon } from "../art/monsterIcons";
import { type AiMove, computerAct } from "../combat/ai";
import { DX8, DY8, type Dir8, type Point, adjacent, distance, distance2 } from "../combat/battlefield";
import type { Award, Combat, CombatEvent, CombatResult } from "../combat/combat";
import { type Combatant, movementOf } from "../combat/combatant";
import { canAimAt, covered, inReach } from "../combat/magic";
import type { Game, GameState, Pointer } from "../core/game";
import { drawSkullTile, drawWallTile } from "../demo/art";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { SpellDef, SpellId } from "../rules/spells";
import { COMBAT, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar } from "../ui/menu";
import { wrapText } from "../ui/text";
import { Picker } from "./picker";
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
  /** A figure that leaves the map as the beat starts. */
  leaves?: Combatant;
  /** True if a skull marks its tile while the beat lasts: it went down rather than away. */
  skull?: boolean;
  /** Words on the command line meanwhile, such as a monster's `GUARDING`. */
  status?: string;
}

/** A spell that is being aimed. */
interface SpellAim {
  spell: SpellDef;
  /** Creatures picked so far, for a spell that takes several. */
  picked: Combatant[];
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
  /** The game's settings: the message speed starts from them and is written back when changed. */
  settings?: { speed: number };
}

/** Player names are cyan and monster names yellow; a charmed monster's is blue. [C64], [FAQ 7.4] */
function nameColour(c: Combatant): number {
  if (c.home === "party") return C.Cyan;
  return c.side === "party" ? C.LightBlue : C.Yellow;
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
      if (event.outcome !== "none") lines.push(...describeFall(defender, event.outcome));
      return lines;
    }
    case "sweep":
      return [named(event.who), plain("SWEEPS")];
    case "bleed":
      return event.died ? [named(event.who), plain("DIES")] : [];
    case "cast":
      // The PC game's words, until a spell has been seen cast on the C64. [FAQ] code walk-through
      if (event.begun) return [named(event.who), plain("BEGINS CASTING")];
      return [named(event.who), plain("CASTS A SPELL"), plain("SPELL:"), plain(event.spell.name)];
    case "hurt": {
      const lines = [named(event.who), plain(`IS HIT FOR ${event.damage}`), plain("POINTS OF DAMAGE")];
      if (event.outcome !== "none") lines.push(...describeFall(event.who, event.outcome));
      return lines;
    }
    case "note":
      return [named(event.who), ...event.words.map(plain)];
    default:
      return [];
  }
}

/** What follows a blow that fells its target. */
function describeFall(who: Combatant, outcome: string): Line[] {
  if (outcome === "killed") return [named(who), plain("IS KILLED")];
  if (outcome === "dying") return [named(who), plain("GOES DOWN"), plain("AND IS DYING")];
  return [named(who), plain("GOES DOWN")];
}

/**
 * A fight on screen: the 7x7 window on the battlefield, the panel with the
 * acting figure's name, hit points and armour class and the messages, and
 * the command line. The rules are the `Combat` engine's; this class takes
 * the player's commands, lets the computer move its figures and tells what
 * happened.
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
  private spellAim: SpellAim | undefined;
  private speed = DEFAULT_SPEED;
  /** Whether party members on `QUICK` cast spells. Off until switched on. [Decision] */
  quickMagic = false;
  /** A yes-or-no question on the command line. */
  private question: MenuBar | undefined;
  /** Figures drawn on the map. A felled one stays until its fall is told. */
  private readonly onMap = new Set<Combatant>();
  /** Everyone who has been put on the map at some time. */
  private readonly known = new Set<Combatant>();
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
      {
        label: "CAST",
        visible: () => this.combat.castable(me()).length > 0 && this.combat.canCastNow(me()),
        action: () => this.chooseSpell(),
      },
      {
        label: "TURN",
        visible: () => me().clericLevel > 0 && !me().hasTurned,
        action: () => this.endTurn(() => this.combat.turnUndead(me())),
      },
      { label: "QUICK", action: () => this.goQuick([me()]) },
      { label: "DONE", action: () => this.setMode("done") },
    ]);
    this.aimMenu = new MenuBar([
      { label: "NEXT", action: () => this.cycleTarget(1) },
      { label: "PREV", action: () => this.cycleTarget(-1) },
      { label: "MANUAL", action: () => this.setMode("manual") },
      { label: "TARGET", visible: () => this.canTarget(), action: () => this.attackTarget() },
      { label: "EXIT", action: () => this.leaveAim() },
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
    this.setSpeed(options.settings?.speed ?? DEFAULT_SPEED);
    this.noteArrivals();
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
    if (this.options.settings) this.options.settings.speed = this.speed;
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

  /** Put figures that have joined the fight, such as the animated dead, on the map. */
  private noteArrivals(): void {
    for (const c of this.combat.combatants) {
      if (this.known.has(c)) continue;
      this.known.add(c);
      if (c.state === "active") this.onMap.add(c);
      this.facesLeft.set(c, DX8[c.facing]! < 0);
    }
  }

  /** Queue what the engine reported, then carry on with `then` once it has been shown. */
  private show(events: CombatEvent[], then: () => void): void {
    this.noteArrivals();
    for (const event of events) {
      const lines = describeEvent(event);
      let who = this.subject;
      let leaves: Combatant | undefined;
      let skull = false;
      if (event.type === "attack") {
        who = event.attacker;
        if (event.outcome !== "none") {
          leaves = event.defender;
          skull = true;
        }
      } else if (event.type === "hurt") {
        who = event.who;
        if (event.outcome !== "none") {
          leaves = event.who;
          skull = true;
        }
      } else if (event.type === "note" || event.type === "cast") {
        who = event.who;
        if (event.type === "note" && event.leaves) {
          leaves = event.who;
          skull = event.leaves === "falls";
        }
      }
      if (lines.length > 0) this.beats.push({ who, lines, ms: 1, leaves, skull });
      // A monster that ends its turn on guard says so on the command line; a player's GUARD says nothing. [C64]
      if (event.type === "guard" && event.who.control === "computer") {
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
      if (this.beat.leaves) this.onMap.delete(this.beat.leaves);
      if (this.beat.who && this.onMap.has(this.beat.who)) this.follow(this.beat.who);
      this.lines = this.beat.lines;
      this.beat.ms *= messageMs(this.speed);
      return;
    }
    const then = this.after;
    this.after = undefined;
    then?.();
  }

  /** True for a party member the player gives orders to. */
  private commanded(c: Combatant): boolean {
    return c.home === "party" && c.side === "party" && c.control === "player" && !c.fleeing;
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
      if (this.commanded(who)) this.giveMenu(who);
      else {
        this.acting = undefined;
        this.computerStep(who);
      }
    });
  }

  private giveMenu(who: Combatant): void {
    this.acting = who;
    this.subject = who;
    this.spellAim = undefined;
    this.menu.select(this.menu.items[0]!);
    this.mode = "menu";
  }

  /** One step, blow or spell of a figure the computer runs, then the next, until its turn is over. */
  private computerStep(c: Combatant): void {
    const move: AiMove = computerAct(this.combat, c, { magic: c.home === "monsters" || this.quickMagic });
    this.noteFacing();
    this.follow(c);
    const events = this.combat.drain();
    if (move === "moved") this.beats.push({ who: c, lines: [], ms: STEP_SHARE, status: moveLine(c) });
    this.show(events, () => {
      const over = move === "done" || this.combat.result || c.state !== "active" || c.initiative <= 0;
      if (over) this.nextTurn();
      // Control taken back in the middle of a turn: the player finishes it.
      else if (this.commanded(c)) this.giveMenu(c);
      else this.computerStep(c);
    });
  }

  /**
   * QUICK: hand party members to the computer and let it play the turn in
   * hand. Space gives every character back to the player. [C64], [FAQ 2.6]
   */
  private goQuick(who: readonly Combatant[]): void {
    for (const c of who) c.control = "computer";
    const c = this.acting;
    if (!c) return;
    this.acting = undefined;
    this.lines = [];
    this.computerStep(c);
  }

  private takeControl(): void {
    for (const c of this.combat.combatants) {
      if (c.home === "party" && c.side === "party") c.control = "player";
    }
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
    this.takeControl();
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
    this.noteFacing();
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
    this.spellAim = undefined;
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
    } else if (result === "edge") {
      // Off the edge of the battlefield: a try at getting away. [FAQ 7.10]
      this.ask(
        "FLEE:",
        () => {
          this.combat.flee(c);
          this.resolve("move");
        },
        () => (this.mode = "move"),
      );
    }
  }

  /** CAST: pick a spell from memory, then what to aim it at. */
  private chooseSpell(): void {
    const c = this.acting!;
    const spells = this.combat.castable(c);
    const count = (s: SpellDef) => c.spells.filter((id) => id === s.id).length;
    this.game.push(
      new Picker(this.game, {
        title: c.name,
        subtitle: "SPELLS IN MEMORY",
        background: COMBAT.background,
        items: () => spells.map((s) => ({ label: s.name, note: count(s) > 1 ? `(${count(s)})` : undefined })),
        verbs: [
          {
            label: "CAST",
            action: (i) => {
              this.game.pop();
              this.beginSpell(spells[i]!);
            },
          },
        ],
      }),
    );
  }

  /** A spell has been chosen: cast it if it needs no aiming, otherwise aim it. */
  beginSpell(spell: SpellDef): void {
    const kind = spell.aim.kind;
    if (kind === "self" || kind === "all") {
      this.castSpell(spell, {});
      return;
    }
    this.spellAim = { spell, picked: [] };
    this.enterAim();
  }

  private castSpell(spell: SpellDef, target: { at?: Point; targets?: Combatant[] }): void {
    const c = this.acting!;
    this.spellAim = undefined;
    this.subject = c;
    this.endTurn(() => this.combat.cast(c, spell.id as SpellId, target));
  }

  /** Everyone else on the field, nearest first, friend and foe alike, and the aimer last. [C64] */
  private aimList(): Combatant[] {
    const c = this.acting!;
    const others = this.combat.combatants.filter((o) => o !== c && o.state === "active" && !o.blinkedOut);
    return [...others.sort((a, b) => distance2(c, a) - distance2(c, b)), c];
  }

  private enterAim(): void {
    this.targets = this.aimList();
    this.aimMenu.select(this.aimMenu.items[0]!);
    // A spell meant for friends starts on the caster, anything else on the nearest figure.
    const first = this.spellAim?.spell.side === "allies" ? this.acting : this.targets[0];
    this.cursor = first ? { x: first.x, y: first.y } : { x: this.acting!.x, y: this.acting!.y };
    this.mode = "aim";
    this.aimAt(this.cursor);
  }

  /** EXIT from aiming: a spell with targets already picked is cast at those; otherwise nothing is spent. */
  private leaveAim(): void {
    const aim = this.spellAim;
    if (aim && aim.picked.length > 0) this.castSpell(aim.spell, { targets: aim.picked });
    else this.backToMenu();
  }

  /** Put the aiming box on a tile and show who stands there. */
  private aimAt(at: Point): void {
    this.cursor = { x: at.x, y: at.y };
    this.follow(at);
    this.subject = this.combat.at(at.x, at.y);
    this.lines = [];
    const c = this.acting!;
    // The distance counts for a shot and for a spell. [DOS]
    if ((c.missile || this.spellAim) && (at.x !== c.x || at.y !== c.y)) this.lines.push(plain(`RANGE = ${distance(c, at)}`));
    const picked = this.spellAim?.picked.length ?? 0;
    if (picked > 0) this.lines.push(plain(`TARGETS: ${picked}`));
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

  /** What `TARGET` would do with the aimed-at tile, if anything. */
  private targetKind(): "spell" | "melee" | "shot" | undefined {
    const c = this.acting!;
    const aim = this.spellAim;
    if (aim) {
      const kind = aim.spell.aim.kind;
      if (kind === "one" || kind === "several") {
        const who = this.combat.at(this.cursor.x, this.cursor.y);
        return who && canAimAt(this.combat, c, aim.spell, who) ? "spell" : undefined;
      }
      return inReach(this.combat, c, aim.spell, this.cursor) ? "spell" : undefined;
    }
    const target = this.targetUnderCursor();
    if (!target) return undefined;
    if (c.attacksLeft > 0 && adjacent(c, target)) return "melee";
    return this.combat.shotBlocked(c, target) ? undefined : "shot";
  }

  /** True if the aimed-at tile can be attacked, shot at or made the target of the spell in hand. */
  private canTarget(): boolean {
    return this.targetKind() !== undefined;
  }

  private attackTarget(): void {
    const c = this.acting!;
    const kind = this.targetKind();
    if (!kind) return;
    if (kind === "spell") {
      this.targetSpell();
      return;
    }
    const target = this.targetUnderCursor()!;
    const done = kind === "melee" ? this.combat.attack(c, target) : this.combat.shoot(c, target);
    if (done) this.resolve("menu");
  }

  private targetSpell(): void {
    const aim = this.spellAim!;
    const { spell } = aim;
    if (spell.aim.kind !== "one" && spell.aim.kind !== "several") {
      this.castSpell(spell, { at: { ...this.cursor } });
      return;
    }
    const who = this.combat.at(this.cursor.x, this.cursor.y)!;
    if (spell.aim.kind === "one") {
      this.castSpell(spell, { targets: [who] });
      return;
    }
    if (aim.picked.includes(who)) {
      this.lines = [plain("ALREADY BEEN"), plain("TARGETED")];
      return;
    }
    aim.picked.push(who);
    if (aim.picked.length >= spell.aim.max) this.castSpell(spell, { targets: aim.picked });
    else {
      this.mode = "aim";
      this.aimAt(this.cursor);
    }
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
        // Space takes the party back from the computer; any key hurries the message along. [FAQ 2.6]
        if (key === "space") this.takeControl();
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
        // The PC's keys for the whole party and for its magic. [FAQ 2.6]
        if (key === "ALT+Q") this.goQuick(this.combat.combatants.filter((c) => c.home === "party"));
        else if (key === "ALT+M") {
          this.quickMagic = !this.quickMagic;
          this.lines = [plain(this.quickMagic ? "MAGIC ON" : "MAGIC OFF")];
        } else this.menu.handleKey(key);
        return;
      case "ask":
        // Escape answers NO.
        if (key === "escape") this.question?.hotkey("N");
        else this.question?.handleKey(key);
        return;
      case "aim":
        if (key === "escape") this.leaveAim();
        else this.aimMenu.handleKey(key);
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
        const fx = x0 + vx;
        const fy = y0 + vy;
        if (!field.inBounds(fx, fy)) screen.fillRect(px, py, tile, tile, C.Black);
        else if (field.isWall(fx, fy)) {
          if (field.outdoor) drawTreeTile(screen, px, py, (fx * 7 + fy * 3) % 3 === 0);
          else drawWallTile(screen, px, py, tile);
        }
        else if (this.combat.inCloud({ x: fx, y: fy })) drawCloudTile(screen, px, py, tile);
      }
    }
    // The squares the spell in hand would cover.
    if (this.spellAim && (this.mode === "aim" || this.mode === "manual") && this.acting) {
      const kind = this.spellAim.spell.aim.kind;
      if (kind === "area" || kind === "cloud" || kind === "bolt") {
        for (const p of covered(this.combat, this.acting, this.spellAim.spell, this.cursor)) {
          if (!inView(p)) continue;
          const px = map.x + (p.x - x0) * tile;
          const py = map.y + (p.y - y0) * tile;
          for (const [dx, dy] of [[2, 2], [tile - 4, 2], [2, tile - 4], [tile - 4, tile - 4]] as const) {
            screen.fillRect(px + dx, py + dy, 2, 2, C.White);
          }
        }
      }
    }
    // A skull marks the tile of someone going down while that is being told; then the tile is bare. [C64]
    const fallen = this.mode === "show" && this.beat?.skull ? this.beat.leaves : undefined;
    if (fallen && inView(fallen)) drawSkullTile(screen, map.x + (fallen.x - x0) * tile, map.y + (fallen.y - y0) * tile);
    const striker = this.mode === "show" && this.beat && this.beat.lines.length > 0 ? this.beat.who : undefined;
    const boxed = this.boxedTile();
    for (const c of this.onMap) {
      if (!inView(c) || c.blinkedOut) continue;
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
  const left = c ? Math.min(c.moveLeft, movementOf(c) * 2) : 0;
  return `MOVE/ATTACK, MOVE LEFT = ${Math.floor(left / 2)}`;
}

/** What stands in the way in open country: a tree, or now and then a rock. Placeholder art. */
function drawTreeTile(screen: Screen, x: number, y: number, rock: boolean): void {
  if (rock) {
    screen.fillRect(x + 4, y + 10, 16, 10, C.LightGrey);
    screen.fillRect(x + 7, y + 7, 10, 3, C.LightGrey);
    screen.fillRect(x + 6, y + 18, 14, 2, C.Grey);
    return;
  }
  screen.fillRect(x + 10, y + 14, 4, 8, C.Brown);
  screen.fillRect(x + 4, y + 6, 16, 9, C.Green);
  screen.fillRect(x + 7, y + 2, 10, 4, C.Green);
  screen.fillRect(x + 8, y + 8, 3, 2, C.LightGreen);
}

/** A square of stinking cloud: a scatter of green on the floor. Placeholder art. */
function drawCloudTile(screen: Screen, x: number, y: number, size: number): void {
  for (let dy = 1; dy < size; dy += 4) {
    for (let dx = (dy % 8) + 1; dx < size; dx += 6) screen.fillRect(x + dx, y + dy, 2, 2, C.LightGreen);
  }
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
