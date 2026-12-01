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
import { rollDice } from "../rules/dice";
import { type Battlefield, DX8, DY8, type Dir8, adjacent, directionTo, isDiagonal } from "./battlefield";
import type { Combatant, Side } from "./combatant";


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
    }
  | { type: "sweep"; who: Combatant }
  | { type: "guard"; who: Combatant }
  | { type: "delay"; who: Combatant }
  | { type: "bandage"; by: Combatant | undefined; who: Combatant }
  | { type: "bleed"; who: Combatant; died: boolean }
  | { type: "over"; result: CombatResult };

export type CombatResult = "won" | "lost";

/** What a step in a direction came to. */
export type StepResult = "moved" | "attacked" | "wall" | "edge" | "ally" | "tired" | "spent";

export interface CombatOptions {
  /** The side that is surprised and loses 6 points of initiative in the first round. */
  surprised?: Side;
}

export interface Award {
  /** Experience of all monsters defeated. */
  total: number;
  /** What each party member's share comes to; those not OK lose theirs. */
  share: number;
  /** What each character who is OK gained, with any bonus for a high prime score. */
  gains: Map<Character, number>;
}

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
  /** True from the start of a round until its end has been dealt with. */
  private roundOpen = false;
  /** Events not yet collected by `drain`. */
  private pending: CombatEvent[] = [];

  constructor(
    readonly field: Battlefield,
    readonly combatants: readonly Combatant[],
    private readonly rng: Rng,
    private readonly options: CombatOptions = {},
  ) {}

  /** Hand over the events since the last call. */
  drain(): CombatEvent[] {
    const out = this.pending;
    this.pending = [];
    return out;
  }

  private emit(event: CombatEvent): void {
    this.pending.push(event);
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

  /** True while a party member is losing a hit point a round. */
  get someoneDying(): boolean {
    return this.combatants.some((c) => c.side === "party" && c.state === "dying");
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
    for (let rounds = 0; rounds < 1000 && !this.result; rounds++) {
      if (!this.roundOpen) {
        this.startRound();
        continue;
      }
      const who = this.pickNext();
      if (who) {
        this.beginTurn(who);
        return who;
      }
      this.endRound();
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
      c.initiative = c.helpless ? 0 : rollInitiative(this.rng, c.reaction, surprised);
      c.moveLeft = c.movement * 2;
      c.attacksLeft = attacksInRound(c.halfAttacks, this.round);
      c.attackersThisRound = [];
    }
  }

  /**
   * The highest initiative acts next. Ties are broken by 1d100 each, and
   * after that the one further down the list goes first, which favours the
   * monsters. [FAQ 7.11.3]
   */
  private pickNext(): Combatant | undefined {
    const ready = this.combatants.filter((c) => c.state === "active" && c.initiative > 0);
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

  private beginTurn(c: Combatant): void {
    this.current = c;
    c.guarding = false;
    c.attackersSinceActed = [];
  }

  /** A minute passes; the dying lose a hit point and die at -10. [FAQ 7.2] */
  private endRound(): void {
    this.roundOpen = false;
    this.minutes++;
    for (const c of this.combatants) {
      if (c.state !== "dying") continue;
      c.hp--;
      const died = c.hp <= -10;
      if (died) c.state = "dead";
      this.emit({ type: "bleed", who: c, died });
    }
    this.checkOver(true);
  }

  /** End a combatant's actions for the round. */
  private finish(c: Combatant): void {
    c.initiative = 0;
    c.moveLeft = 0;
  }

  /** True once no monster is left on the field; the fight is won when the round ends. */
  get cleared(): boolean {
    return !this.combatants.some((c) => c.side === "monsters" && c.state === "active");
  }

  private checkOver(roundEnded = false): void {
    if (this.result) return;
    if (!this.combatants.some((c) => c.side === "party" && c.state === "active")) this.result = "lost";
    else if (roundEnded && this.cleared) this.result = "won";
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
    const enemies = this.enemiesOf(c).filter((e) => !e.helpless);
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
    if (c.state !== "active") this.finish(c);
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

    if (target.helpless) {
      // One blow fells a helpless defender and uses up the round. [FAQ 7.8.3]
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
   * A fighter of level 2 or more attacks one adjacent enemy of 0 hit dice
   * per level in a single round. [FAQ 7.7.2] Returns false if this attack
   * is not a sweep.
   */
  private sweep(c: Combatant, target: Combatant): boolean {
    if (c.side !== "party" || c.fighterLevel < 2 || target.hitDice !== 0) return false;
    const weak = this.enemiesOf(c).filter((e) => e !== target && e.hitDice === 0 && !e.helpless && adjacent(e, c));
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
    const dying = this.combatants.filter((o) => o.side === c.side && o.state === "dying");
    if (dying.length === 0) return false;
    for (const who of dying) {
      who.hp = 0;
      who.state = "unconscious";
      this.emit({ type: "bandage", by: c, who });
    }
    this.finish(c);
    return true;
  }

  // ------------------------------------------------------------------ blows

  /** One attack roll and its damage. Returns true if it hit. */
  private strike(attacker: Combatant, defender: Combatant, fromBehind: boolean): boolean {
    for (const list of [defender.attackersThisRound, defender.attackersSinceActed]) {
      if (!list.includes(attacker.id)) list.push(attacker.id);
    }
    let kind: AttackKind = "normal";
    if (this.isBackstab(attacker, defender)) kind = "backstab";
    else if (fromBehind || strikesRear(this.tilesOf(defender.attackersThisRound))) kind = "behind";

    // A backstab is 2 easier to land, on top of the rear armour class. [FAQ 7.8.1]
    const thac0 = attacker.thac0 - (kind === "backstab" ? 2 : 0);
    const ac = kind === "normal" ? defender.ac : defender.acRear;
    const hit = hits(this.rng.int(1, 20), thac0, ac);
    if (kind === "normal") defender.facing = directionTo(defender, attacker);

    let damage = 0;
    let outcome: Outcome = "none";
    if (hit) {
      damage = Math.max(0, rollDice(this.rng, defender.large ? attacker.damageLarge : attacker.damage) + attacker.damageBonus);
      if (kind === "backstab") damage *= backstabMultiplier(attacker.thiefLevel);
      outcome = this.wound(defender, damage);
    }
    this.emit({ type: "attack", attacker, defender, kind, hit, damage, outcome });
    this.checkOver();
    return hit;
  }

  /** A blow at a helpless defender: it lands and leaves the defender dying at -5. [FAQ 7.2] */
  private fell(attacker: Combatant, defender: Combatant): void {
    const damage = defender.hp + 5;
    defender.hp = -5;
    defender.state = "dying";
    defender.helpless = false;
    defender.guarding = false;
    defender.initiative = 0;
    this.emit({ type: "attack", attacker, defender, kind: "helpless", hit: true, damage, outcome: "dying" });
    this.checkOver();
  }

  /**
   * Take hit points off. At 0 a combatant is unconscious, below 0 dying and
   * at -10 dead. [FAQ 7.2] Monsters go down the same way: a goblin brought
   * to -1 "goes down and is dying". [C64]
   */
  private wound(defender: Combatant, damage: number): Outcome {
    defender.hp -= damage;
    if (defender.hp > 0) return "none";
    defender.guarding = false;
    defender.initiative = 0;
    if (defender.hp <= -10) {
      defender.hp = -10;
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
   * Close a fight: bandage the dying, write hit points and condition back to
   * the party's characters and share out the experience. Everyone in the
   * party takes a share, but only those who are OK keep it. [FAQ 7.4]
   */
  settle(): Award {
    let total = 0;
    for (const c of this.combatants) {
      if (c.side === "monsters" && c.state !== "active") total += c.exp;
      if (c.state === "dying" && this.result === "won") {
        c.hp = 0;
        c.state = "unconscious";
        this.emit({ type: "bandage", by: undefined, who: c });
      }
    }
    const party = this.side("party");
    const share = this.result === "won" && party.length > 0 ? Math.floor(total / party.length) : 0;
    const gains = new Map<Character, number>();
    for (const c of party) {
      const ch = c.character;
      if (!ch) continue;
      ch.hp = Math.max(0, c.hp);
      ch.status = c.state === "active" ? "okay" : c.state;
      if (c.state === "active" && share > 0) {
        const gain = experienceGain(ch, share);
        ch.exp += gain;
        gains.set(ch, gain);
      }
    }
    return { total, share, gains };
  }
}
