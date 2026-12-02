import type { Rng } from "../core/rng";
import { charismaReaction } from "../rules/abilities";
import { experienceGain } from "../rules/attack";
import { type Character, movement } from "../rules/character";
import { rollDice } from "../rules/dice";
import { COIN_KINDS, type Coins, type ItemId, giveCoins, itemWeight, noCoins, partyStrength, purseOf, removeItem } from "../rules/money";
import { MONSTERS, type MonsterDef } from "../rules/monsters";
import { characterSaves, raceSaveBonus, savePasses, SAVE_KINDS } from "../rules/saves";
import type { Dir } from "../world/area";
import {
  ATTITUDES,
  type Attitude,
  type EncounterStep,
  type MonsterGroup,
  type Num,
  type Response,
  type Step,
  type Test,
  type Treasure,
} from "./script";

/** How a fight asked for by an event came out. */
export type FightResult = "won" | "lost" | "fled";

/** A fight as the runner hands it to the screen: everything worked out. */
export interface FightSpec {
  monsters: MonsterDef[];
  /** Squares between the sides at the start. */
  distance: number;
  surprised?: "party" | "monsters";
  morale?: number;
  /** Treasure besides what the monsters carry. */
  coins: Coins;
  items: ItemId[];
}

/**
 * What the runner needs from the game around it. Calls that put a question
 * to the player take a `done` to call with the answer; everything else
 * returns at once.
 */
export interface EventHost {
  readonly party: Character[];
  readonly flags: Record<string, number>;
  readonly rng: Rng;
  readonly searching: boolean;
  readonly facing: Dir;
  /** Game minutes since the adventure began. */
  readonly minutes: number;
  /** The character the party is led by: the one chosen on the roster. */
  leader(): Character;
  /** Write text to the window under the picture. */
  say(text: string, clear: boolean): void;
  /** Wait for Return. */
  pause(done: () => void): void;
  picture(name: string | null): void;
  /** Offer a choice; `done` gets the index picked. */
  choose(prompt: string | undefined, labels: string[], vertical: boolean, done: (index: number) => void): void;
  fight(spec: FightSpec, done: (result: FightResult) => void): void;
  treasure(coins: Coins, items: ItemId[], done: () => void): void;
  journal(entry: number, tale: boolean, done: () => void): void;
  /** Put the party on another square, of this area or another. */
  travel(area: string | undefined, x: number, y: number, facing: Dir | undefined): void;
  /** Step back to the square the party came from. */
  back(): void;
  /** Go back to the place the party was in before it last changed areas. */
  returnToPlace(): void;
  /** Open a place of business; `done` is called when the party leaves it. */
  service(step: Extract<Step, { do: "shop" | "temple" | "training" | "inn" }>, done: () => void): void;
  /** Ask who pays a price in gold and take it; `done` hears whether it was paid. */
  whoPays(gold: number, done: (paid: boolean) => void): void;
  /** Ask for a number on the command line. */
  amount(prompt: string, done: (n: number) => void): void;
  /** Hit points, experience or belongings have changed. */
  changed(): void;
  /** Nobody in the party is left standing. */
  destroyed(): void;
}

/** The squares the sides stand apart for an encounter's distance; in a fight each is a map square further. */
const DEFAULT_DISTANCE = 1;

interface Frame {
  steps: readonly Step[];
  at: number;
  /** Set on the frame of an encounter's parlay steps, so `fight` and `leave` know what they refer to. */
  encounter?: Meeting;
}

/** An encounter in progress. */
interface Meeting {
  step: EncounterStep;
  monsters: MonsterDef[];
  distance: number;
  /** 0 nobody, 1 the monsters surprise the party, 2 the party surprises the monsters, 3 both. [FAQ 12.3.3] */
  surprise: 0 | 1 | 2 | 3;
}

/**
 * Runs event scripts. It keeps a stack of step lists and goes through them
 * until one needs the player; the host calls back and it goes on. Nothing
 * is kept between events but the flags.
 */
export class EventRunner {
  private frames: Frame[] = [];
  private onEnd: (() => void) | undefined;
  private waiting = false;

  constructor(
    private readonly host: EventHost,
    private readonly scripts: Record<string, Step[]>,
  ) {}

  /** True while an event is in progress. */
  get running(): boolean {
    return this.frames.length > 0 || this.waiting;
  }

  /** Run an event of the area. Returns false if there is none by that name or one is already running. */
  start(event: string, onEnd?: () => void): boolean {
    const steps = this.scripts[event];
    if (!steps || this.running) return false;
    this.frames = [{ steps, at: 0 }];
    this.onEnd = onEnd;
    this.run();
    return true;
  }

  /** Run a list of steps that is not one of the area's named events, such as an encounter made up on the spot. */
  startSteps(steps: readonly Step[], onEnd?: () => void): boolean {
    if (this.running) return false;
    this.frames = [{ steps, at: 0 }];
    this.onEnd = onEnd;
    this.run();
    return true;
  }

  /** Give up the event in progress. */
  stop(): void {
    this.frames = [];
    this.waiting = false;
    this.finish();
  }

  // ----------------------------------------------------------------- values

  num(n: Num | undefined, fallback = 0): number {
    if (n === undefined) return fallback;
    if (typeof n === "number") return n;
    if ("flag" in n) return this.host.flags[n.flag] ?? 0;
    if ("roll" in n) return rollDice(this.host.rng, n.roll);
    const strength = partyStrength(this.host.party);
    const value = Math.floor((strength * (n.times ?? 1)) / (n.over ?? 1)) + (n.plus ?? 0);
    return Math.max(n.min ?? 0, value);
  }

  test(t: Test): boolean {
    const { host } = this;
    if ("all" in t) return t.all.every((x) => this.test(x));
    if ("any" in t) return t.any.some((x) => this.test(x));
    if ("not" in t && typeof t.not === "object") return !this.test(t.not);
    if ("flag" in t) {
      const value = host.flags[t.flag] ?? 0;
      if (t.is !== undefined) return value === t.is;
      if (t.not !== undefined) return value !== t.not;
      if (t.atLeast !== undefined) return value >= t.atLeast;
      if (t.below !== undefined) return value < t.below;
      return value !== 0;
    }
    if ("chance" in t) return host.rng.int(1, t.outOf ?? 100) <= this.num(t.chance);
    if ("searching" in t) return host.searching;
    if ("daytime" in t) return host.minutes % 1440 < 14 * 60;
    if ("facing" in t) return host.facing === t.facing;
    if ("partyHas" in t) {
      return host.party.some((ch) => ch.status === "okay" && (ch.race === t.partyHas || ch.classes.includes(t.partyHas as never)));
    }
    if ("carrying" in t) return host.party.some((ch) => (ch.items ?? []).some((i) => i.id === t.carrying));
    return false;
  }

  private monsters(groups: readonly MonsterGroup[]): MonsterDef[] {
    const out: MonsterDef[] = [];
    for (const g of groups) {
      const count = Math.max(0, this.num(g.count));
      for (let i = 0; i < count; i++) out.push(MONSTERS[g.monster]);
    }
    return out;
  }

  private loot(t: Treasure | undefined): { coins: Coins; items: ItemId[] } {
    const coins = noCoins();
    for (const kind of COIN_KINDS) coins[kind] = Math.max(0, this.num(t?.coins?.[kind]));
    return { coins, items: [...(t?.items ?? [])] };
  }

  // ---------------------------------------------------------------- running

  private finish(): void {
    const then = this.onEnd;
    this.onEnd = undefined;
    then?.();
  }

  /** Go on with the steps after a question has been answered. */
  private resume(extra?: Frame): void {
    this.waiting = false;
    if (extra) this.frames.push(extra);
    this.run();
  }

  private push(steps: readonly Step[] | undefined, encounter?: Meeting): void {
    if (steps && steps.length > 0) this.frames.push({ steps, at: 0, encounter });
  }

  /** The encounter the steps being run belong to, if they are an encounter's parlay. */
  private meeting(): Meeting | undefined {
    for (let i = this.frames.length - 1; i >= 0; i--) if (this.frames[i]!.encounter) return this.frames[i]!.encounter;
    return undefined;
  }

  private run(): void {
    for (let guard = 0; guard < 10_000; guard++) {
      const frame = this.frames[this.frames.length - 1];
      if (!frame) {
        this.finish();
        return;
      }
      const step = frame.steps[frame.at++];
      if (!step) {
        this.frames.pop();
        continue;
      }
      if (this.exec(step)) return;
    }
    throw new Error("event script does not end");
  }

  /** Carry out one step. Returns true if the runner now waits for the player. */
  private exec(step: Step): boolean {
    const { host } = this;
    // The flag is set before the host is asked: a host may answer on the spot.
    const wait = () => {
      this.waiting = true;
    };
    switch (step.do) {
      case "text":
        host.say(step.text, step.clear === true);
        return false;
      case "pause":
        wait();
        host.pause(() => this.resume());
        return true;
      case "picture":
        host.picture(step.picture);
        return false;
      case "menu": {
        // Options with a condition are only offered while it holds.
        const options = step.options.filter((o) => !o.when || this.test(o.when));
        if (options.length === 0) return false;
        wait();
        host.choose(step.prompt, options.map((o) => o.label), step.vertical === true, (i) => {
          this.waiting = false;
          this.push(options[i]?.then);
          this.run();
        });
        return true;
      }
      case "shop":
      case "temple":
      case "training":
      case "inn":
        wait();
        host.service(step, () => this.resume());
        return true;
      case "pay":
        wait();
        host.whoPays(step.gold, (paid) => {
          this.waiting = false;
          this.push(paid ? step.paid : step.refused);
          this.run();
        });
        return true;
      case "rob":
        this.rob(step.percent, step.itemChance);
        return false;
      case "wager":
        wait();
        host.amount("WAGER HOW MUCH GOLD", (n) => {
          this.waiting = false;
          this.push(this.wager(step, n));
          this.run();
        });
        return true;
      case "tale":
        wait();
        host.journal(host.rng.int(1, step.of), true, () => this.resume());
        return true;
      case "ask":
        wait();
        host.choose(step.prompt, ["YES", "NO"], false, (i) => {
          this.waiting = false;
          this.push(i === 0 ? step.yes : step.no);
          this.run();
        });
        return true;
      case "set":
        host.flags[step.flag] = this.num(step.to);
        return false;
      case "add":
        host.flags[step.flag] = (host.flags[step.flag] ?? 0) + this.num(step.by);
        return false;
      case "if":
        this.push(this.test(step.test) ? step.then : step.else);
        return false;
      case "call":
        this.push(this.scripts[step.event]);
        return false;
      case "stop":
        this.frames = [];
        return false;
      case "back":
        host.back();
        return false;
      case "return":
        host.returnToPlace();
        return false;
      case "move":
        host.travel(step.area, step.x, step.y, step.facing);
        return false;
      case "experience": {
        const each = this.num(step.each);
        for (const ch of host.party) if (ch.status === "okay") ch.exp += experienceGain(ch, each);
        host.changed();
        return false;
      }
      case "damage":
        this.damage(step);
        return false;
      case "journal":
        wait();
        host.journal(step.entry, step.tale === true, () => this.resume());
        return true;
      case "treasure": {
        const { coins, items } = this.loot(step);
        wait();
        host.treasure(coins, items, () => this.resume());
        return true;
      }
      case "combat": {
        const { coins, items } = this.loot(step.treasure);
        wait();
        this.fight(
          { monsters: this.monsters(step.monsters), distance: step.distance ?? 0, surprised: step.surprised, morale: step.morale, coins, items },
          step.won,
          step.fled,
        );
        return true;
      }
      case "encounter":
        wait();
        this.meet(step);
        return true;
      case "fight": {
        const m = this.meeting();
        if (!m) return false;
        wait();
        this.fightMeeting(m);
        return true;
      }
      case "leave": {
        const m = this.meeting();
        if (!m) return false;
        // What follows in the parlay steps is dropped: the meeting is over.
        this.dropMeeting();
        host.picture(null);
        this.push(m.step.left);
        return false;
      }
    }
  }

  /** Forget the rest of the steps of the encounter being talked through. */
  private dropMeeting(): void {
    for (let i = this.frames.length - 1; i >= 0; i--) {
      if (!this.frames[i]!.encounter) continue;
      this.frames.length = i;
      return;
    }
  }

  /**
   * Theft: every character loses a share of each kind of money, and each
   * thing in its pack may go: light things (under 25 coins) with the
   * chance given, middling ones (up to 255) with 50 less and heavy ones
   * with 90 less. [FAQ 12.3.3] Readied things are not spared.
   */
  private rob(percent: number, itemChance: number): void {
    const { host } = this;
    for (const ch of host.party) {
      const purse = purseOf(ch);
      for (const kind of COIN_KINDS) giveCoins(ch, kind, -Math.floor((purse[kind] * percent) / 100));
      for (let i = (ch.items ?? []).length - 1; i >= 0; i--) {
        const weight = itemWeight(ch.items![i]!);
        const chance = itemChance - (weight > 255 ? 90 : weight >= 25 ? 50 : 0);
        if (chance > 0 && host.rng.int(1, 100) <= chance) removeItem(ch, i);
      }
    }
    host.changed();
  }

  /** A wager by the leader: the stake is lost, doubled or kept. Returns the steps that follow. */
  private wager(step: Extract<Step, { do: "wager" }>, asked: number): Step[] | undefined {
    const { host } = this;
    const ch = host.leader();
    const stake = Math.min(asked, ch.gold);
    if (stake <= 0) return step.kept;
    const roll = host.rng.int(1, 100);
    if (roll <= step.lose) {
      giveCoins(ch, "gold", -stake);
      host.changed();
      return step.lost;
    }
    if (roll <= step.lose + step.win) {
      giveCoins(ch, "gold", stake);
      host.changed();
      return step.won;
    }
    return step.kept;
  }

  private damage(step: Extract<Step, { do: "damage" }>): void {
    const { host } = this;
    const standing = host.party.filter((ch) => ch.status === "okay");
    if (standing.length === 0) return;
    const rolled = rollDice(host.rng, step.dice);
    let victims = standing;
    if (step.who === "leader") victims = [host.leader().status === "okay" ? host.leader() : standing[0]!];
    else if (step.who === "random") victims = [standing[host.rng.int(0, standing.length - 1)]!];
    for (const ch of victims) {
      let amount = rolled;
      if (step.save) {
        const k = SAVE_KINDS.indexOf(step.save);
        if (savePasses(host.rng.int(1, 20), characterSaves(ch)[k]!, raceSaveBonus(ch, step.save))) amount = Math.floor(amount / 2);
      }
      ch.hp -= amount;
      // Outside a fight nobody lies bleeding: at nothing a character is out, at -10 dead. [Decision]
      if (ch.hp <= -10) {
        ch.hp = 0;
        ch.status = "dead";
      } else if (ch.hp <= 0) {
        ch.hp = 0;
        ch.status = "unconscious";
      }
    }
    host.changed();
    if (!host.party.some((ch) => ch.status === "okay")) {
      this.frames = [];
      host.destroyed();
    }
  }

  // -------------------------------------------------------------- encounters

  private fight(spec: FightSpec, won: Step[] | undefined, fled: Step[] | undefined): void {
    this.host.fight(spec, (result) => {
      this.waiting = false;
      if (result === "lost") {
        this.frames = [];
        this.finish();
        return;
      }
      this.push(result === "won" ? won : fled);
      this.run();
    });
  }

  private fightMeeting(m: Meeting): void {
    this.dropMeeting();
    const { coins, items } = this.loot(m.step.treasure);
    const surprised = m.surprise === 1 ? "party" : m.surprise === 2 ? "monsters" : undefined;
    this.fight({ monsters: m.monsters, distance: m.distance, surprised, morale: m.step.morale, coins, items }, m.step.won, m.step.fled);
  }

  /**
   * Surprise: each side rolls 1d6 and surprises the other on a 1 or 2, or
   * more with a modifier. [FAQ 7.11.2]
   */
  private rollSurprise(step: EncounterStep): Meeting["surprise"] {
    if (step.surprise === false) return 0;
    const { rng } = this.host;
    const party = rng.int(1, 6) <= 2 + (step.surprise?.party ?? 0);
    const monsters = rng.int(1, 6) <= 2 + (step.surprise?.monsters ?? 0);
    return ((monsters ? 1 : 0) + (party ? 2 : 0)) as Meeting["surprise"];
  }

  private meet(step: EncounterStep): void {
    const m: Meeting = {
      step,
      monsters: this.monsters(step.monsters),
      distance: Math.min(2, Math.max(0, step.distance ?? DEFAULT_DISTANCE)),
      surprise: this.rollSurprise(step),
    };
    const { host } = this;
    host.picture(step.picture ?? `monster:${m.monsters[0]?.icon ?? ""}`);
    this.describe(m, true);
    // Monsters that surprise the party attack before anything can be said. [FAQ 7.11.2]
    if (m.surprise === 1) {
      host.say(`YOU ARE SURPRISED BY ${step.name}`, false);
      host.pause(() => this.fightMeeting(m));
      return;
    }
    this.menu(m);
  }

  private describe(m: Meeting, clear: boolean): void {
    const { text } = m.step;
    if (text === undefined) return;
    const line = typeof text === "string" ? text : (text[Math.min(m.distance, text.length - 1)] ?? "");
    if (line) this.host.say(line, clear);
  }

  /**
   * What the monsters do when the party picks a command, where the script
   * does not say: they fight if attacked or waited for, unless they are
   * the ones surprised and the party is not, in which case waiting lets them slip away; they
   * let the party come closer and are willing to hear it. [FAQ 6.13.2]
   */
  private response(m: Meeting, command: "combat" | "wait" | "flee" | "advance" | "parlay"): Response {
    const scripted = m.step.responses?.[command];
    if (scripted) return scripted;
    if (command === "wait") return m.surprise === 2 ? "flee" : "combat";
    if (command === "advance") return "same";
    if (command === "parlay") return "parlay";
    return "combat";
  }

  private menu(m: Meeting): void {
    const last = m.distance > 0 ? "ADVANCE" : "PARLAY";
    this.host.choose(undefined, ["COMBAT", "WAIT", "FLEE", last], false, (i) => {
      const command = (["combat", "wait", "flee", m.distance > 0 ? "advance" : "parlay"] as const)[i]!;
      if (command === "combat") {
        this.fightMeeting(m);
        return;
      }
      if (command === "flee") {
        this.flee(m);
        return;
      }
      const response = this.response(m, command);
      if (response === "combat") this.fightMeeting(m);
      else if (response === "flee") this.monstersFlee(m);
      else if (response === "advance" || (response === "same" && command === "advance")) {
        m.distance = Math.max(0, m.distance - 1);
        this.describe(m, true);
        this.menu(m);
      } else if (response === "parlay" || (response === "same" && command === "parlay")) this.parlay(m);
      else this.menu(m);
    });
  }

  /**
   * FLEE: the party gets away if its slowest member moves at least as
   * fast as the monsters, and only if neither side is surprised. There is
   * no dice roll. [FAQ 7.10], [FAQ 6.13.2]
   */
  private flee(m: Meeting): void {
    const slowest = Math.min(...this.host.party.filter((ch) => ch.status === "okay").map(movement));
    const needed = m.step.fleeMovement ?? Math.max(0, ...m.monsters.map((d) => d.movement));
    if (m.surprise === 0 && slowest >= needed) {
      this.waiting = false;
      this.push(m.step.fled ?? [{ do: "back" }]);
      this.run();
      return;
    }
    this.fightMeeting(m);
  }

  private monstersFlee(m: Meeting): void {
    // The PC game's words. [FAQ] code walk-through
    this.host.say("THE MONSTERS FLEE.", true);
    this.host.picture(null);
    this.waiting = false;
    this.push(m.step.left);
    this.run();
  }

  /** PARLAY: one of five ways of speaking, each with its own outcome in the script. [Manual], [FAQ 12.3.3] */
  private parlay(m: Meeting): void {
    this.host.choose(undefined, ATTITUDES.map((a) => a.toUpperCase()), false, (i) => {
      const attitude: Attitude = ATTITUDES[i]!;
      let steps = m.step.parlay?.[attitude];
      const { talk, name } = m.step;
      if (!steps && talk) {
        // Monsters met at random are won over or not by the FAQ's sum. Its words. [FAQ 6.13.2]
        const outcome = parleyOutcome(talk.receptive, talk.modifiers[attitude], this.host.leader(), this.host.rng);
        if (outcome === "truce") {
          steps = [{ do: "text", text: `YOU CONVINCE THE ${name} THAT COMBAT IS NOT NECESSARY AND YOU GO ON YOUR WAY.`, clear: true }, { do: "leave" }];
        } else if (outcome === "leave") {
          steps = [{ do: "text", text: `THE ${name} FALL FOR YOUR SPARKLING PERSONALITY AND WANDER AWAY WITHOUT A FIGHT.`, clear: true }, { do: "leave" }];
        }
      }
      this.waiting = false;
      // A way of speaking with no answer to it leads to a fight.
      this.frames.push({ steps: steps ?? [{ do: "fight" }], at: 0, encounter: m });
      this.run();
    });
  }
}

/**
 * The outcome of talking to monsters met at random: their receptiveness,
 * what the chosen way of speaking is worth to them, the speaker's charisma
 * and 1d31. Up to 99 they attack, 100 to 139 they agree not to fight, 140
 * and over they wander off. A receptiveness of 0 is always hostile and 50
 * always friendly. [FAQ 6.13.2]
 */
export function parleyOutcome(receptiveness: number, attitudeModifier: number, speaker: Character, rng: Rng): "attack" | "truce" | "leave" {
  if (receptiveness <= 0) return "attack";
  if (receptiveness >= 50) return "truce";
  const score = receptiveness + attitudeModifier + charismaReaction(speaker.abilities.cha) + rng.int(1, 31);
  if (score <= 99) return "attack";
  return score <= 139 ? "truce" : "leave";
}
