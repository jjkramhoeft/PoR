import type { Rng } from "../core/rng";
import {
  type AttackKind,
  attacksInRound,
  backstabMultiplier,
  experienceGain,
  hits,
  rollInitiative,
  strikesRear,
} from "../rules/attack";
import type { Character } from "../rules/character";
import { dice, rollDice } from "../rules/dice";
import { rangePenalty } from "../rules/items";
import { type Coins, type ItemId, addCoins, coinExperience, noCoins, spendAmmo } from "../rules/money";
import { type SaveKind, savePasses } from "../rules/saves";
import { SPELLS, type SpellDef, type SpellId, castingDelay } from "../rules/spells";
import { UNDEAD_KINDS, turnOutcome, turnsMany } from "../rules/turning";
import {
  type Battlefield,
  DX8,
  DY8,
  type Dir8,
  type Point,
  adjacent,
  directionTo,
  distance,
  isDiagonal,
} from "./battlefield";
import {
  type Casting,
  type Combatant,
  HELPLESS_KINDS,
  type Side,
  effect,
  enlargeBonus,
  has,
  isHelpless,
  movementOf,
  removeEffect,
  saveBase,
  saveModifier,
} from "./combatant";
import { resolveSpell } from "./magic";

/** What a blow leaves of its target. */
export type Outcome = "none" | "down" | "dying" | "killed";

/** What happened, in order, for the screen to tell. The engine itself draws nothing. */
export type CombatEvent =
  | { type: "round"; round: number }
  | {
      type: "attack";
      attacker: Combatant;
      defender: Combatant;
      kind: AttackKind;
      hit: boolean;
      damage: number;
      outcome: Outcome;
      /** True for a shot or a throw. */
      missile: boolean;
    }
  | { type: "sweep"; who: Combatant }
  | { type: "guard"; who: Combatant }
  | { type: "delay"; who: Combatant }
  | { type: "bandage"; by: Combatant | undefined; who: Combatant }
  | { type: "bleed"; who: Combatant; died: boolean }
  /** A spell is begun (`begun`) or goes off. */
  | { type: "cast"; who: Combatant; spell: SpellDef; begun: boolean }
  /** Damage that is not a blow: a spell's. */
  | { type: "hurt"; who: Combatant; damage: number; outcome: Outcome }
  /**
   * Something that is told in words under a name: `IS HELD`, `SURRENDERS`.
   * `leaves` says the figure is gone from the map: "falls" with a skull,
   * "goes" without.
   */
  | { type: "note"; who: Combatant; words: string[]; leaves?: "falls" | "goes" }
  | { type: "over"; result: CombatResult };

/** How a fight ends: every monster beaten, the party beaten, or the party run away. */
export type CombatResult = "won" | "lost" | "fled";

/** What a step in a direction came to. */
export type StepResult = "moved" | "attacked" | "wall" | "edge" | "ally" | "tired" | "spent";

export interface CombatOptions {
  /** The side that is surprised and loses 6 points of initiative in the first round. */
  surprised?: Side;
  /**
   * The monsters' morale, 0 to 100: they break once they have lost that
   * share of the hit points they started with. [FAQ 7.13] Left out, they
   * fight to the end.
   */
  morale?: number;
  /** True between walls, where a fireball spreads to seven squares across. [FAQ 8.3.3] */
  indoors?: boolean;
  /** Treasure the fight is over, besides what the monsters carry. */
  loot?: { coins: Coins; items: ItemId[] };
}

export interface Award {
  /** Experience of all monsters defeated and of the money they leave. */
  total: number;
  /** What each share comes to: the total divided among the party members who are OK. */
  share: number;
  /** What a won fight leaves lying: the beaten monsters' money and gear and the fight's own treasure. */
  loot: { coins: Coins; items: ItemId[] };
  /** What each character who is OK gained, with any bonus for a high prime score. */
  gains: Map<Character, number>;
}

/** A stinking cloud on the field. */
export interface Cloud {
  squares: Point[];
  rounds: number;
}

/** The morale of a hireling: the share of its own hit points it will lose before it runs. [Decision], after [FAQ 7.13] */
export const NPC_MORALE = 50;

/** Cost of a step in half squares: a diagonal counts one and a half. [FAQ 2.6] */
export function stepCost(dir: Dir8): number {
  return isDiagonal(dir) ? 3 : 2;
}

/**
 * A fight, from the first round to the last blow. It holds the battlefield
 * and the combatants, rolls the dice and applies the rules; the screen and
 * the computer's choices sit on top of it. Given the same seed, the same
 * commands always play out the same way.
 */
export class Combat {
  round = 0;
  /** Game minutes the fight has taken: one per round. [FAQ 7.3] */
  minutes = 0;
  /** The combatant whose turn it is. */
  current: Combatant | undefined;
  /**
   * Set when the fight is decided. It is lost the moment nobody in the party
   * stands; it is won at the end of the round in which the last monster
   * fell, so the rest of the party still gets its turns. [C64]
   */
  result: CombatResult | undefined;
  /** Stinking clouds hanging over the field. */
  clouds: Cloud[] = [];
  /** True once the monsters' morale has broken. */
  broken = false;
  /** True from the start of a round until its end has been dealt with. */
  private roundOpen = false;
  /** Events not yet collected by `drain`. */
  private pending: CombatEvent[] = [];

  constructor(
    readonly field: Battlefield,
    readonly combatants: Combatant[],
    readonly rng: Rng,
    readonly options: CombatOptions = {},
  ) {}

  /** Hand over the events since the last call. */
  drain(): CombatEvent[] {
    const out = this.pending;
    this.pending = [];
    return out;
  }

  emit(event: CombatEvent): void {
    this.pending.push(event);
  }

  /** Tell something in words under a combatant's name. */
  note(who: Combatant, words: string[], leaves?: "falls" | "goes"): void {
    this.emit({ type: "note", who, words, leaves });
  }

  // ---------------------------------------------------------------- queries

  inPlay(c: Combatant): boolean {
    return c.state === "active";
  }

  side(side: Side): Combatant[] {
    return this.combatants.filter((c) => c.side === side);
  }

  /** The figure standing on a tile. */
  at(x: number, y: number): Combatant | undefined {
    return this.combatants.find((c) => c.state === "active" && c.x === x && c.y === y);
  }

  enemiesOf(c: Combatant): Combatant[] {
    return this.combatants.filter((o) => o.side !== c.side && o.state === "active");
  }

  alliesOf(c: Combatant): Combatant[] {
    return this.combatants.filter((o) => o.side === c.side && o.state === "active");
  }

  /** True while a party member is losing a hit point a round. */
  get someoneDying(): boolean {
    return this.combatants.some((c) => c.home === "party" && c.state === "dying");
  }

  /** True if the square lies in a stinking cloud. */
  inCloud(p: Point): boolean {
    return this.clouds.some((cl) => cl.squares.some((s) => s.x === p.x && s.y === p.y));
  }

  /** True if one combatant can tell where another is: not blinked out, and not invisible to it. */
  canSee(c: Combatant, target: Combatant): boolean {
    if (target.blinkedOut) return false;
    if (has(target, "invisible") && !has(c, "detect-invisible") && target.side !== c.side) return false;
    return this.field.lineOfSight(c, target);
  }

  /** Magical silence clings to its target and spreads to the squares beside it. [FAQ 8.2.2] */
  silenced(c: Combatant): boolean {
    if (has(c, "silence")) return true;
    return this.combatants.some((o) => o !== c && o.state === "active" && has(o, "silence") && adjacent(o, c));
  }

  /** True if the combatant could cast a spell right now, had it one. */
  canCastNow(c: Combatant): boolean {
    return c.state === "active" && !isHelpless(c) && !this.silenced(c) && !has(c, "coughing");
  }

  /** The spells in memory that can be cast in a fight, each named once. */
  castable(c: Combatant): SpellDef[] {
    const seen = new Set<SpellId>();
    const out: SpellDef[] = [];
    for (const id of c.spells) {
      if (seen.has(id) || !SPELLS[id].combat) continue;
      seen.add(id);
      out.push(SPELLS[id]);
    }
    return out;
  }

  // ----------------------------------------------------------------- rounds

  /**
   * Move on to the next turn: pick who acts, starting a new round when the
   * old one is used up. Returns the combatant to act, or undefined once the
   * fight is over.
   */
  next(): Combatant | undefined {
    this.current = undefined;
    // A round in which nobody can act (everyone surprised) just passes.
    for (let rounds = 0; rounds < 5000 && !this.result; rounds++) {
      if (!this.roundOpen) {
        this.startRound();
        continue;
      }
      const who = this.pickNext();
      if (!who) {
        this.endRound();
        continue;
      }
      if (this.beginTurn(who)) return who;
    }
    return undefined;
  }

  /**
   * CONTINUE BATTLE: play on after a fight is won, a round at a time, for
   * the things only a fight allows, such as bandaging. [C64]
   */
  resume(): void {
    if (this.result === "won") this.result = undefined;
  }

  private startRound(): void {
    this.roundOpen = true;
    this.round++;
    this.emit({ type: "round", round: this.round });
    for (const c of this.combatants) {
      if (c.state !== "active") continue;
      const surprised = this.round === 1 && this.options.surprised === c.side;
      c.initiative = isHelpless(c) ? 0 : rollInitiative(this.rng, c.reaction, surprised);
      c.moveLeft = movementOf(c) * 2;
      // Haste doubles the attacks and slow halves them. [FAQ 8.3.3]
      const half = has(c, "haste") ? c.halfAttacks * 2 : has(c, "slow") ? Math.floor(c.halfAttacks / 2) : c.halfAttacks;
      c.attacksLeft = attacksInRound(half, this.round);
      const rate = c.missile?.rate ?? 0;
      c.shotsLeft = has(c, "haste") ? rate * 2 : has(c, "slow") ? Math.max(1, Math.floor(rate / 2)) : rate;
      c.attackersThisRound = [];
    }
  }

  /**
   * The highest initiative acts next. Ties are broken by 1d100 each, and
   * after that the one further down the list goes first, which favours the
   * monsters. [FAQ 7.11.3]
   */
  private pickNext(): Combatant | undefined {
    const ready = this.combatants.filter((c) => c.state === "active" && c.initiative > 0 && !isHelpless(c));
    const top = Math.max(...ready.map((c) => c.initiative));
    const tied = ready.filter((c) => c.initiative === top);
    if (tied.length <= 1) return tied[0];
    let best = tied[0]!;
    let bestRoll = 0;
    for (const c of tied) {
      const roll = this.rng.int(1, 100);
      if (roll >= bestRoll) {
        best = c;
        bestRoll = roll;
      }
    }
    return best;
  }

  /**
   * Start a combatant's turn. Returns false if the turn is used up before
   * it could choose anything: it chokes in a cloud, or a spell it began
   * earlier goes off now.
   */
  private beginTurn(c: Combatant): boolean {
    this.current = c;
    c.guarding = false;
    c.attackersSinceActed = [];
    c.blinkedOut = false;
    this.cloudCheck(c);
    if (isHelpless(c) || c.state !== "active") {
      this.finish(c);
      return false;
    }
    if (c.casting) {
      this.release(c);
      return false;
    }
    return true;
  }

  /** A minute passes; the dying lose a hit point and die at -10. [FAQ 7.2] */
  private endRound(): void {
    this.roundOpen = false;
    this.minutes++;
    for (const c of this.combatants) {
      if (c.state === "dying") {
        c.hp--;
        const died = c.hp <= -10;
        if (died) c.state = "dead";
        this.emit({ type: "bleed", who: c, died });
      }
      // Magic runs down a round at a time; what is indefinite stays.
      for (const e of c.effects) if (e.rounds < 9000) e.rounds--;
      const ended = c.effects.filter((e) => e.rounds <= 0);
      c.effects = c.effects.filter((e) => e.rounds > 0);
      if (ended.some((e) => e.kind === "charmed")) c.side = c.home;
    }
    for (const cl of this.clouds) cl.rounds--;
    this.clouds = this.clouds.filter((cl) => cl.rounds > 0);
    this.checkMorale();
    // With no monster left to hold it, a charm on a party member ends.
    if (!this.combatants.some((c) => c.home === "monsters" && c.side === "monsters" && c.state === "active")) {
      for (const c of this.combatants) {
        if (c.home === "party" && c.side !== "party" && c.state === "active") this.uncharm(c);
      }
    }
    this.checkOver(true);
  }

  /**
   * Morale is looked at between rounds: the monsters break once they have
   * lost their morale's share of the hit points they started with. Bless
   * adds 5 and Curse takes 5. There is no dice roll. [FAQ 7.13]
   */
  private checkMorale(): void {
    // A hireling breaks on its own account, once it has lost half its hit points; it then runs. [FAQ 7.13]
    for (const c of this.combatants) {
      if (!c.character?.npc || c.state !== "active" || c.fleeing || has(c, "bless")) continue;
      if ((c.hpMax - c.hp) * 100 >= NPC_MORALE * c.hpMax) {
        c.fleeing = true;
        this.note(c, ["IS FORCED TO FLEE"]);
      }
    }
    if (this.broken || this.options.morale === undefined) return;
    const all = this.combatants.filter((c) => c.home === "monsters");
    const standing = all.filter((c) => c.state === "active" && c.side === "monsters");
    if (standing.length === 0) return;
    const start = all.reduce((sum, c) => sum + c.hpMax, 0);
    const left = standing.reduce((sum, c) => sum + Math.max(0, c.hp), 0);
    let morale = this.options.morale;
    if (standing.some((c) => has(c, "bless"))) morale += 5;
    if (standing.some((c) => has(c, "curse"))) morale -= 5;
    if (morale >= 100) return;
    if ((start - left) * 100 >= morale * start) this.broken = true;
  }

  /** End a combatant's actions for the round. */
  finish(c: Combatant): void {
    c.initiative = 0;
    c.moveLeft = 0;
    // A blinking creature blinks out once it has acted. [FAQ 8.3.3]
    if (has(c, "blink")) c.blinkedOut = true;
  }

  /** True once no monster is left on the field; the fight is won when the round ends. */
  get cleared(): boolean {
    return !this.combatants.some((c) => c.home === "monsters" && c.side === "monsters" && c.state === "active");
  }

  checkOver(roundEnded = false): void {
    if (this.result) return;
    const party = this.combatants.filter((c) => c.home === "party");
    if (!party.some((c) => c.state === "active" && c.side === "party")) {
      this.result = party.some((c) => c.state === "fled") ? "fled" : "lost";
    } else if (roundEnded && this.cleared) this.result = "won";
    if (this.result) this.emit({ type: "over", result: this.result });
  }

  // --------------------------------------------------------------- commands

  /** What stops a step, or "moved"/"attacked" if nothing would. Nothing changes. */
  probe(c: Combatant, dir: Dir8): StepResult {
    const x = c.x + DX8[dir]!;
    const y = c.y + DY8[dir]!;
    if (!this.field.inBounds(x, y)) return "edge";
    if (this.field.isWall(x, y)) return "wall";
    const other = this.at(x, y);
    if (other) {
      if (other.side === c.side) return "ally";
      return c.attacksLeft > 0 ? "attacked" : "spent";
    }
    return c.moveLeft >= stepCost(dir) ? "moved" : "tired";
  }

  /**
   * Step in a direction. Walking into an enemy attacks it. Leaving an
   * enemy's side gives it a free blow at the mover's back, and coming next
   * to a guarding enemy gives that one a blow too. [FAQ 7.11.3]
   */
  step(c: Combatant, dir: Dir8): StepResult {
    const result = this.probe(c, dir);
    if (result === "attacked") {
      this.attack(c, this.at(c.x + DX8[dir]!, c.y + DY8[dir]!)!);
      return result;
    }
    if (result !== "moved") return result;

    const from = { x: c.x, y: c.y };
    const to = { x: c.x + DX8[dir]!, y: c.y + DY8[dir]! };
    // Nobody strikes at what it cannot see, and those running away do not strike at all. [FAQ 8.3.2]
    const unseen = (e: Combatant) => has(c, "invisible") && !has(e, "detect-invisible");
    const enemies = this.enemiesOf(c).filter((e) => !isHelpless(e) && !e.fleeing && !unseen(e));
    const left = enemies.filter((e) => adjacent(e, from) && !adjacent(e, to));
    const guards = enemies.filter((e) => e.guarding && adjacent(e, to) && !adjacent(e, from));

    c.x = to.x;
    c.y = to.y;
    c.facing = dir;
    c.moveLeft -= stepCost(dir);
    for (const e of left) {
      if (c.state !== "active") break;
      this.strike(e, c, true);
    }
    for (const e of guards) {
      if (c.state !== "active") break;
      e.guarding = false;
      e.facing = directionTo(e, c);
      this.strike(e, c, false);
    }
    if (c.state === "active") this.cloudCheck(c);
    if (c.state !== "active" || isHelpless(c)) this.finish(c);
    return "moved";
  }

  /**
   * Attack an adjacent enemy with every attack left this round, until it
   * falls. The attacker's turn is over when no blow landed or no attack is
   * left. Returns false if the attack could not be made. An attack on
   * someone of the attacker's own side has to be asked for with `onAlly`.
   */
  attack(c: Combatant, target: Combatant, onAlly = false): boolean {
    if (c.attacksLeft <= 0 || target.state !== "active" || target === c || !adjacent(c, target)) return false;
    if (target.side === c.side && !onAlly) return false;
    c.facing = directionTo(c, target);

    if (isHelpless(target)) {
      // One blow fells a helpless defender and uses up the round. [FAQ 7.8.3]
      removeEffect(c, "invisible");
      this.fell(c, target);
      c.attacksLeft = 0;
      this.finish(c);
      return true;
    }

    if (this.sweep(c, target)) return true;

    let landed = false;
    while (c.attacksLeft > 0 && target.state === "active") {
      c.attacksLeft--;
      if (this.strike(c, target, false)) landed = true;
    }
    if (!landed || c.attacksLeft <= 0) this.finish(c);
    return true;
  }

  /**
   * Why a combatant cannot shoot at a target, or undefined if it can. A
   * launcher is no use with an enemy alongside, and nobody shoots at what
   * it cannot see. [FAQ 7.8.1]
   */
  shotBlocked(c: Combatant, target: Combatant): "unarmed" | "spent" | "engaged" | "unseen" | "range" | undefined {
    if (!c.missile || c.ammo <= 0) return "unarmed";
    if (c.shotsLeft <= 0) return "spent";
    if (target === c || target.state !== "active") return "unseen";
    if (c.missile.launcher && this.enemiesOf(c).some((e) => adjacent(e, c))) return "engaged";
    if (!this.canSee(c, target)) return "unseen";
    if (rangePenalty(c.missile, distance(c, target)) === undefined) return "range";
    return undefined;
  }

  /**
   * Shoot or throw at a target with every missile left this round, until
   * it falls or the ammunition runs out; that ends the turn. Friends in
   * the line of fire do not get in the way. [FAQ 7.8.1]
   */
  shoot(c: Combatant, target: Combatant, onAlly = false): boolean {
    if (this.shotBlocked(c, target)) return false;
    if (target.side === c.side && !onAlly) return false;
    c.facing = directionTo(c, target);
    while (c.shotsLeft > 0 && c.ammo > 0 && target.state === "active") {
      c.shotsLeft--;
      c.ammo--;
      this.strike(c, target, false, true);
    }
    c.attacksLeft = 0;
    this.finish(c);
    return true;
  }

  /**
   * A fighter of level 2 or more attacks one adjacent enemy of 0 hit dice
   * per level in a single round. [FAQ 7.7.2] Returns false if this attack
   * is not a sweep.
   */
  private sweep(c: Combatant, target: Combatant): boolean {
    if (c.home !== "party" || c.fighterLevel < 2 || target.hitDice !== 0) return false;
    const weak = this.enemiesOf(c).filter((e) => e !== target && e.hitDice === 0 && !isHelpless(e) && adjacent(e, c));
    if (weak.length === 0) return false;
    this.emit({ type: "sweep", who: c });
    for (const e of [target, ...weak].slice(0, c.fighterLevel)) this.strike(c, e, false);
    c.attacksLeft = 0;
    this.finish(c);
    return true;
  }

  /** GUARD: end the turn and strike the next enemy that comes alongside. */
  guard(c: Combatant): void {
    this.finish(c);
    c.guarding = true;
    this.emit({ type: "guard", who: c });
  }

  /** DELAY: act again at the end of the round, by dropping initiative to 1. [FAQ 7.11.3] */
  delay(c: Combatant): void {
    c.initiative = Math.min(c.initiative, 1);
    this.emit({ type: "delay", who: c });
  }

  /** QUIT: give up the rest of the turn. */
  quit(c: Combatant): void {
    this.finish(c);
  }

  /**
   * BANDAGE: stop the bleeding of everyone dying on the bandager's side, at
   * any distance, and end the turn. Returns false if nobody is dying.
   * [C64]: one use saw to both of two dying characters. The FAQ says the
   * first one only. [FAQ 7.2]
   */
  bandage(c: Combatant): boolean {
    const dying = this.combatants.filter((o) => o.home === c.home && o.state === "dying");
    if (dying.length === 0) return false;
    for (const who of dying) {
      who.hp = 0;
      who.state = "unconscious";
      this.emit({ type: "bandage", by: c, who });
    }
    this.finish(c);
    return true;
  }

  /**
   * Try to leave by the edge of the battlefield. It always works if no
   * enemy can see the one leaving; otherwise it is certain for whoever is
   * faster than every enemy, an even chance at the same speed, and
   * hopeless if any enemy is faster. A failed try ends the turn. [FAQ 7.10]
   */
  flee(c: Combatant): boolean {
    const enemies = this.enemiesOf(c).filter((e) => !isHelpless(e));
    let escaped = true;
    if (enemies.some((e) => this.field.lineOfSight(e, c))) {
      const fastest = Math.max(...enemies.map(movementOf));
      const mine = movementOf(c);
      escaped = mine > fastest || (mine === fastest && this.rng.int(1, 2) === 1);
    }
    if (escaped) {
      c.state = "fled";
      c.casting = undefined;
      this.finish(c);
      this.note(c, ["GOT AWAY"], "goes");
    } else {
      this.note(c, ["ESCAPE IS BLOCKED"]);
      this.finish(c);
    }
    this.checkOver();
    return escaped;
  }

  /** A monster whose morale has broken gives itself up. It still counts as beaten. [FAQ 7.13] */
  surrender(c: Combatant): void {
    c.state = "surrendered";
    c.casting = undefined;
    this.finish(c);
    this.note(c, ["SURRENDERS"], "goes");
    this.checkOver();
  }

  /**
   * TURN: a cleric turns undead, once in a fight. One roll of 1d20 counts
   * against every kind of undead in sight, weakest first, until 1d12 of
   * them (6+1d6 where the table says so) have been turned or destroyed.
   * [FAQ 7.12] Returns false if the combatant cannot turn.
   */
  turnUndead(c: Combatant): boolean {
    if (c.clericLevel <= 0 || c.hasTurned || c.state !== "active") return false;
    c.hasTurned = true;
    this.note(c, ["TURNS UNDEAD..."]);
    const undead = this.enemiesOf(c)
      .filter((e) => e.undead && !e.fleeing && this.field.lineOfSight(c, e))
      .sort((a, b) => UNDEAD_KINDS.indexOf(a.undead!) - UNDEAD_KINDS.indexOf(b.undead!));
    const roll = this.rng.int(1, 20);
    let count = -1;
    let any = false;
    for (const e of undead) {
      const outcome = turnOutcome(e.undead!, c.clericLevel, roll);
      if (outcome === "none") continue;
      if (count < 0) count = turnsMany(e.undead!, c.clericLevel) ? 6 + this.rng.int(1, 6) : this.rng.int(1, 12);
      if (count === 0) break;
      count--;
      any = true;
      if (outcome === "destroyed") {
        e.hp = -10;
        e.state = "dead";
        e.initiative = 0;
        this.note(e, ["IS DESTROYED"], "falls");
      } else {
        e.fleeing = true;
        e.guarding = false;
        this.note(e, ["IS TURNED"]);
      }
    }
    if (!any) this.note(c, ["NOTHING HAPPENS..."]);
    this.finish(c);
    this.checkOver();
    return true;
  }

  // ------------------------------------------------------------------ magic

  /**
   * Cast a spell from memory. A spell with a casting time of three
   * segments or more is only begun: the caster's initiative drops by a
   * third of the casting time and the spell goes off when its turn comes
   * round again, unless it is hurt first. [FAQ 7.11.3], [FAQ 8.1] Either
   * way the turn is over. Returns false if the spell could not be cast.
   */
  cast(c: Combatant, id: SpellId, target: Omit<Casting, "spell"> = {}): boolean {
    const spell = SPELLS[id];
    const at = c.spells.indexOf(id);
    if (at < 0 || !spell.combat || !this.canCastNow(c)) return false;
    c.spells.splice(at, 1);
    // Casting gives away the invisible. [FAQ 8.3.2]
    removeEffect(c, "invisible");
    c.casting = { spell, ...target };
    const goesOffAt = Math.max(1, c.initiative - castingDelay(spell));
    if (goesOffAt >= c.initiative) {
      this.release(c);
      return true;
    }
    this.emit({ type: "cast", who: c, spell, begun: true });
    c.initiative = goesOffAt;
    c.moveLeft = 0;
    c.attacksLeft = 0;
    c.shotsLeft = 0;
    return true;
  }

  /** A spell goes off. */
  private release(c: Combatant): void {
    const casting = c.casting;
    c.casting = undefined;
    if (casting) {
      this.emit({ type: "cast", who: c, spell: casting.spell, begun: false });
      resolveSpell(this, c, casting);
    }
    c.attacksLeft = 0;
    this.finish(c);
    this.checkOver();
  }

  /** Put magic to work on a combatant. A kind already at work is replaced, never added to. [FAQ 8.1] */
  addEffect(c: Combatant, kind: string, rounds: number, level: number, n?: number): void {
    removeEffect(c, kind);
    c.effects.push({ kind, rounds, level, n });
    if ((HELPLESS_KINDS as readonly string[]).includes(kind)) {
      c.initiative = 0;
      c.guarding = false;
      c.casting = undefined;
    }
  }

  /** A saving throw: true if it is made. [FAQ 7.9.3] */
  save(c: Combatant, kind: SaveKind, modifier = 0, fire = false): boolean {
    return savePasses(this.rng.int(1, 20), saveBase(c, kind), saveModifier(c, kind, fire) + modifier);
  }

  /** Bring a creature over to the caster's side. Charmed monsters have morale 100. [FAQ 7.2] */
  charm(c: Combatant, to: Side, level: number): void {
    this.addEffect(c, "charmed", 9999, level);
    c.side = to;
    c.control = "computer";
    c.fleeing = false;
    c.guarding = false;
  }

  /** End a charm: the creature goes back to its own side. */
  uncharm(c: Combatant): void {
    removeEffect(c, "charmed");
    c.side = c.home;
    if (c.character) c.control = "player";
  }

  /**
   * A creature standing in a stinking cloud that is not yet affected by it
   * saves against poison: a failure leaves it choking and helpless for
   * 1d4+1 rounds, a success coughing for the rest of the round. [FAQ 8.3.2]
   */
  cloudCheck(c: Combatant): void {
    if (!this.inCloud(c) || has(c, "nauseous") || has(c, "coughing")) return;
    // The undead are immune to poison.
    if (c.undead || has(c, "animated")) return;
    if (this.save(c, "death")) {
      this.addEffect(c, "coughing", 1, 0);
      c.casting = undefined;
      this.note(c, ["STARTS TO COUGH"]);
    } else {
      this.addEffect(c, "nauseous", this.rng.int(1, 4) + 1, 0);
      this.note(c, ["CHOKES AND GAGS", "FROM NAUSEA"]);
    }
  }

  /** Damage that is not a blow, such as a spell's. Returns what it left of the target. */
  hurt(who: Combatant, damage: number): Outcome {
    const outcome = this.wound(who, Math.max(0, damage));
    this.emit({ type: "hurt", who, damage: Math.max(0, damage), outcome });
    this.checkOver();
    return outcome;
  }

  /** Give hit points back, up to the most the combatant can have. */
  heal(who: Combatant, amount: number): number {
    const gained = Math.min(amount, who.hpMax - who.hp);
    who.hp += gained;
    return gained;
  }

  // ------------------------------------------------------------------ blows

  /** What magic adds to an attacker's THAC0 (lower is better). [FAQ 7.8.1] */
  private hitModifier(attacker: Combatant, defender: Combatant): number {
    let mod = 0;
    if (has(attacker, "bless")) mod -= 1;
    if (has(attacker, "spiritual-hammer")) mod -= 1;
    if (has(attacker, "curse")) mod += 1;
    if (has(attacker, "prayer")) mod -= 1;
    if (has(attacker, "unprayer")) mod += 1;
    if (has(attacker, "blind")) mod += 4;
    if (has(attacker, "bestow-curse")) mod += 4;
    if (has(defender, "invisible") && !has(attacker, "detect-invisible")) mod += 4;
    return mod;
  }

  /** True if a protection spell on the defender, or on an ally beside it with the wider one, counts against this attacker. */
  private protectedFrom(defender: Combatant, attacker: Combatant): boolean {
    if (attacker.moral === "neutral") return false;
    const kind = attacker.moral === "evil" ? "prot-evil" : "prot-good";
    if (has(defender, kind) || has(defender, `${kind}-10`)) return true;
    return this.alliesOf(defender).some((o) => o !== defender && has(o, `${kind}-10`) && adjacent(o, defender));
  }

  /** The armour class a blow is rolled against. [FAQ 7.8.2] */
  armourClass(defender: Combatant, attacker: Combatant, rear: boolean): number {
    let ac: number;
    if (has(defender, "coughing")) {
      // Coughing: no shield, no dexterity, four worse, but no worse than 10.
      ac = Math.min(10, defender.acRear + 2);
    } else if (rear) {
      ac = defender.acRear;
    } else {
      // The Shield spell gives armour class 3 from the front if that is better.
      const base = has(defender, "shield") ? Math.min(defender.acBase, 3) : defender.acBase;
      ac = base + defender.dexAc;
    }
    if (has(defender, "blind")) ac += 4;
    if (this.protectedFrom(defender, attacker)) ac -= 2;
    return ac;
  }

  /** One attack roll and its damage. Returns true if it hit. */
  private strike(attacker: Combatant, defender: Combatant, fromBehind: boolean, missile = false): boolean {
    if (!missile) {
      for (const list of [defender.attackersThisRound, defender.attackersSinceActed]) {
        if (!list.includes(attacker.id)) list.push(attacker.id);
      }
    }
    let kind: AttackKind = "normal";
    if (!missile) {
      if (this.isBackstab(attacker, defender)) kind = "backstab";
      else if (fromBehind || strikesRear(this.tilesOf(defender.attackersThisRound))) kind = "behind";
    }

    let thac0: number;
    if (missile) {
      thac0 = attacker.missileThac0 + (rangePenalty(attacker.missile!, distance(attacker, defender)) ?? 0);
    } else {
      // A backstab is 2 easier to land, on top of the rear armour class. [FAQ 7.8.1]
      thac0 = attacker.thac0 - enlargeBonus(attacker).hit - (kind === "backstab" ? 2 : 0);
    }
    thac0 += this.hitModifier(attacker, defender);
    const ac = this.armourClass(defender, attacker, kind !== "normal");
    const hit = hits(this.rng.int(1, 20), thac0, ac);
    if (kind === "normal" && !missile) defender.facing = directionTo(defender, attacker);
    // Striking gives away the invisible. [FAQ 8.3.2]
    removeEffect(attacker, "invisible");
    // A blow from its own side frees a charmed creature. [FAQ 7.2]
    if (has(defender, "charmed") && attacker.home === defender.home && attacker.side === attacker.home) this.uncharm(defender);

    let damage = 0;
    let outcome: Outcome = "none";
    if (hit) {
      if (missile) {
        const m = attacker.missile!;
        damage = Math.max(1, rollDice(this.rng, defender.large ? m.damageLarge : m.damage));
        if (defender.monster?.halfFromEdged && !m.blunt) damage = Math.floor(damage / 2);
        // Protection from Normal Missiles. [FAQ 8.3.3]
        if (has(defender, "prot-missiles")) damage = 0;
      } else {
        // A Spiritual Hammer is a hammer +1 whatever else is in hand. [FAQ 8.2.2]
        const hammer = has(attacker, "spiritual-hammer");
        const weapon = hammer ? dice(1, 4, defender.large ? 1 : 2) : defender.large ? attacker.damageLarge : attacker.damage;
        const rolled = rollDice(this.rng, weapon);
        damage = Math.max(1, rolled + attacker.damageBonus + enlargeBonus(attacker).damage);
        // Ray of Enfeeblement takes a quarter off. [FAQ 8.3.2]
        if (has(attacker, "enfeeble")) damage = Math.floor((damage * 3) / 4);
        if (kind === "backstab") damage *= backstabMultiplier(attacker.thiefLevel);
        if (defender.monster?.halfFromEdged && !attacker.blunt && !hammer) damage = Math.floor(damage / 2);
      }
      outcome = this.wound(defender, damage);
    }
    this.emit({ type: "attack", attacker, defender, kind, hit, damage, outcome, missile });
    this.checkOver();
    return hit;
  }

  /**
   * The attack roll a touch spell needs: the caster's own THAC0 against the
   * target's armour class. [FAQ 8.2.1]
   */
  touch(attacker: Combatant, defender: Combatant): boolean {
    if (isHelpless(defender)) return true;
    const thac0 = attacker.thac0 + this.hitModifier(attacker, defender);
    return hits(this.rng.int(1, 20), thac0, this.armourClass(defender, attacker, false));
  }

  /** A blow at a helpless defender: it lands and leaves the defender dying at -5. [FAQ 7.2] */
  private fell(attacker: Combatant, defender: Combatant): void {
    const damage = defender.hp + 5;
    defender.hp = -5;
    defender.state = "dying";
    this.goDown(defender);
    this.emit({ type: "attack", attacker, defender, kind: "helpless", hit: true, damage, outcome: "dying", missile: false });
    this.checkOver();
  }

  /** What going down does besides the hit points: actions, spells in the making and passing magic all end. */
  private goDown(c: Combatant): void {
    c.helpless = false;
    c.guarding = false;
    c.initiative = 0;
    c.casting = undefined;
    c.downAsAlly = c.home === "monsters" && c.side === "party";
    c.effects = c.effects.filter((e) => !(HELPLESS_KINDS as readonly string[]).includes(e.kind) && e.kind !== "coughing");
  }

  /**
   * Take hit points off. At 0 a combatant is unconscious, below 0 dying and
   * at -10 dead. [FAQ 7.2] Monsters go down the same way: a goblin brought
   * to -1 "goes down and is dying". [C64] Any damage ends a spell that is
   * being cast. [FAQ 7.11.3]
   */
  private wound(defender: Combatant, damage: number): Outcome {
    if (damage > 0 && defender.casting) {
      defender.casting = undefined;
      defender.initiative = 0;
      this.note(defender, ["LOSES THE SPELL"]);
    }
    defender.hp -= damage;
    if (defender.hp > 0) return "none";
    this.goDown(defender);
    // Animated dead are done for at 0. [FAQ 7.2]
    if (defender.hp <= -10 || has(defender, "animated")) {
      defender.hp = Math.min(defender.hp, -10);
      defender.state = "dead";
      return "killed";
    }
    defender.state = defender.hp === 0 ? "unconscious" : "dying";
    return defender.hp === 0 ? "down" : "dying";
  }

  private tilesOf(ids: readonly number[]): { x: number; y: number }[] {
    return ids.map((id) => this.combatants.find((c) => c.id === id)!).map((c) => ({ x: c.x, y: c.y }));
  }

  /**
   * A thief backstabs when it strikes from directly opposite an ally who
   * has attacked the same enemy, after a second ally has attacked it too,
   * and before the enemy has acted again. [FAQ 7.7.4]
   */
  private isBackstab(attacker: Combatant, defender: Combatant): boolean {
    if (!attacker.canBackstab) return false;
    const others = defender.attackersSinceActed
      .filter((id) => id !== attacker.id)
      .map((id) => this.combatants.find((c) => c.id === id)!)
      .filter((c) => c.side === attacker.side);
    if (others.length < 2) return false;
    const ox = 2 * defender.x - attacker.x;
    const oy = 2 * defender.y - attacker.y;
    return others.some((c) => c.state === "active" && c.x === ox && c.y === oy);
  }

  // ---------------------------------------------------------------- the end

  /**
   * Close a fight: bandage the dying, write hit points, condition, spells
   * and lasting magic back to the party's characters and share out the
   * experience.
   *
   * The total is the beaten monsters' experience and that of the money
   * they leave, and it is shared among the party members who are OK at
   * the end. [C64]: six goblin guards (14 each) with 84 silver between
   * them gave a share of 22 to a party of six with two unconscious, which
   * is (84 + 4.2) / 4. The FAQ has everyone take a share and the fallen
   * lose theirs, which would have given 14. [FAQ 7.4]
   *
   * Monsters that ran away are worth nothing, nor are those that went
   * down while charmed; those that surrendered count. [FAQ 7.13] A party
   * that runs loses for good whoever it left lying on the field. [FAQ 7.2]
   */
  settle(): Award {
    let total = 0;
    const loot = { coins: noCoins(), items: [] as ItemId[] };
    if (this.result === "won" && this.options.loot) {
      addCoins(loot.coins, this.options.loot.coins);
      loot.items.push(...this.options.loot.items);
    }
    for (const c of this.combatants) {
      const beaten = c.state !== "active" && c.state !== "fled";
      if (c.home === "monsters" && beaten && !c.downAsAlly) {
        total += c.exp;
        if (this.result === "won" && c.monster) {
          addCoins(loot.coins, c.monster.coins ?? {});
          loot.items.push(...(c.monster.items ?? []));
        }
      }
      if (c.state === "dying" && this.result === "won") {
        c.hp = 0;
        c.state = "unconscious";
        this.emit({ type: "bandage", by: undefined, who: c });
      }
    }
    const party = this.combatants.filter((c) => c.home === "party");
    total = Math.floor(total + coinExperience(loot.coins));
    const standing = party.filter((c) => c.state === "active" && c.side === "party").length;
    const share = this.result === "won" && standing > 0 ? Math.floor(total / standing) : 0;
    const gains = new Map<Character, number>();
    for (const c of party) {
      const ch = c.character;
      if (!ch) continue;
      ch.hp = Math.max(0, c.hp);
      const standing = c.state === "active" || c.state === "fled" || c.state === "surrendered";
      if (standing) ch.status = "okay";
      else if (this.result === "fled") ch.status = "gone";
      else ch.status = c.state as Character["status"];
      if (ch.memorised) ch.memorised = [...c.spells];
      if (ch.gear?.missile) {
        ch.gear.ammo = c.ammo;
        spendAmmo(ch, c.ammo);
      }
      // What is left of lasting magic goes with the character; a fight's own conditions end with it.
      const passing = ["asleep", "held", "nauseous", "coughing", "charmed", "blink", "unprayer", "prayer"];
      const lasting = c.effects.filter((e) => !passing.includes(e.kind));
      if (lasting.length > 0 || ch.effects) {
        ch.effects = lasting.map((e) => ({ kind: e.kind, minutes: e.rounds, level: e.level, n: e.n }));
      }
      if (c.state === "active" && c.side === "party" && share > 0) {
        const gain = experienceGain(ch, share);
        ch.exp += gain;
        gains.set(ch, gain);
      }
    }
    return { total, share, gains, loot };
  }
}

/** The effect a combatant has, for callers that only know its kind. */
export { effect };
