import type { Game, GameState, Pointer } from "../core/game";
import type { Rng } from "../core/rng";
import { drawCampPicture } from "../demo/art";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { castInCamp, effectNames, needsTarget } from "../rules/campMagic";
import type { Character } from "../rules/character";
import {
  REST_MAX,
  REST_TICK,
  type RestProgress,
  type RestRules,
  SAFE_REST,
  restNeeded,
  restTick,
  restTimeText,
} from "../rules/rest";
import { SPELLS, type SpellDef, type SpellId, knownSpells } from "../rules/spells";
import { SAVE_SLOTS, type SaveSlot, type SaveStore, type SavedGame, type Settings } from "../save/saveGame";
import { EXPLORE, MENU_ROW } from "../ui/layout";
import { MENU_COLOURS, MenuBar, type MenuItem } from "../ui/menu";
import { WhoPrompt, drawRoster, rosterRowAt } from "../ui/roster";
import type { GameClock } from "../world/clock";
import { IconEditor } from "./iconEditor";
import { Picker } from "./picker";
import { CharacterSheet } from "./sheet";
import { SpellBook } from "./spellBook";
import { TextScreen } from "./textScreen";

/** What a camp needs from the game around it. */
export interface CampContext {
  /** The party, in marching order. `ORDER` and `DROP` change the list itself. */
  party: Character[];
  clock: GameClock;
  rng: Rng;
  settings: Settings;
  /** How safely the party rests here. */
  rest?: RestRules;
  /** The saved games, and the game as it stands, for `SAVE`. Without them `SAVE` is not offered. */
  saves?: SaveStore;
  makeSave?: () => SavedGame;
  /** Called when the camp is left by `EXIT`. */
  onClose?: () => void;
  /** Called after the camp has closed because the rest was interrupted. */
  onInterrupted?: () => void;
  /** Called when something about the party changed that is worth keeping. */
  onPartyChanged?: () => void;
}

/**
 * Pick a spell from a character's memory and cast it outside a fight: in
 * camp and from the adventure menu. The spell list is a full screen; whom
 * the spell is for is asked from the roster of the screen underneath.
 */
export function castFromMemory(
  game: Game,
  o: {
    caster: Character;
    party: readonly Character[];
    rng: Rng;
    /** Put a question to the roster of the screen that started the casting. */
    ask: (prompt: WhoPrompt | undefined) => void;
    say: (text: string) => void;
    done?: () => void;
  },
): void {
  const { caster } = o;
  const spells = (): SpellDef[] => {
    const seen = new Set<SpellId>();
    const out: SpellDef[] = [];
    for (const id of caster.memorised ?? []) {
      if (seen.has(id) || !SPELLS[id]?.camp) continue;
      seen.add(id);
      out.push(SPELLS[id]);
    }
    return out;
  };
  // With nothing to cast the command does nothing. [C64]
  if (caster.status !== "okay" || spells().length === 0) return;
  const count = (s: SpellDef) => (caster.memorised ?? []).filter((id) => id === s.id).length;
  const cast = (spell: SpellDef, target: Character) => {
    if (castInCamp(caster, spell, target, o.party, o.rng)) o.say(`${caster.name} CASTS ${spell.name}`);
    o.done?.();
  };
  game.push(
    new Picker(game, {
      title: caster.name,
      subtitle: "SPELLS IN MEMORY",
      items: () => spells().map((s) => ({ label: s.name, note: count(s) > 1 ? `(${count(s)})` : undefined })),
      verbs: [
        {
          label: "CAST",
          action: (i) => {
            const spell = spells()[i]!;
            game.pop();
            if (!needsTarget(spell)) {
              cast(spell, caster);
              return;
            }
            o.ask(
              new WhoPrompt("CAST SPELL ON WHOM?", o.party, ["EXIT"], (pick) => {
                o.ask(undefined);
                if (typeof pick !== "string") cast(spell, pick);
              }),
            );
          },
        },
      ],
    }),
  );
}

type Mode = "camp" | "magic" | "alter" | "save" | "slots" | "rest" | "resting" | "speed" | "pics" | "ask" | "notice";

/** Ticks of rest played per second of real time: a night passes in a moment. */
const TICKS_PER_SECOND = 120;

/**
 * The camp: `ENCAMP:SAVE VIEW MAGIC REST ALTER EXIT`, with the magic, rest
 * and alter menus under it. [C64] `camp-menu.png`, `camp-magic.png`,
 * `camp-rest.png`, `camp-alter.png`
 */
export class Camp implements GameState {
  readonly name = "camp";
  private mode: Mode = "camp";
  private member = 0;
  private lines: string[] = ["", "YOU SET UP CAMP..."];
  private who: WhoPrompt | undefined;
  private question: MenuBar | undefined;
  /** Minutes of rest asked for. */
  restTime = 0;
  private progress: RestProgress = { left: 0, rested: 0 };
  private restFrom: Mode = "camp";
  private carry = 0;
  private interrupted = false;
  private readonly rules: RestRules;

  private readonly campBar: MenuBar;
  private readonly magicBar: MenuBar;
  private readonly alterBar: MenuBar;
  private readonly saveBar: MenuBar;
  private readonly slotBar: MenuBar;
  private readonly restBar: MenuBar;
  private readonly speedBar: MenuBar;
  private readonly picsBar: MenuBar;

  constructor(
    private readonly game: Game,
    private readonly ctx: CampContext,
  ) {
    this.rules = ctx.rest ?? SAFE_REST;
    const me = () => this.ctx.party[this.member]!;
    this.campBar = new MenuBar(
      [
        { label: "SAVE", visible: () => ctx.saves !== undefined && ctx.makeSave !== undefined, action: () => this.setMode("save") },
        { label: "VIEW", action: () => this.game.push(new CharacterSheet(this.game, me(), { party: this.ctx.party, onChanged: this.ctx.onPartyChanged })) },
        { label: "MAGIC", action: () => this.setMode("magic") },
        { label: "REST", action: () => this.openRest("camp") },
        { label: "ALTER", action: () => this.setMode("alter") },
        { label: "EXIT", action: () => this.leave() },
      ],
      "ENCAMP:",
    );
    this.magicBar = new MenuBar([
      { label: "CAST", action: () => this.cast() },
      {
        // The book opens only for someone who has one. [C64]
        label: "MEMORIZE",
        action: () => {
          if (me().status === "okay" && knownSpells(me()).length > 0) this.game.push(new SpellBook(this.game, me()));
        },
      },
      // Scribing needs scrolls, which come with the item list; without one the command does nothing. [C64]
      { label: "SCRIBE", action: () => {} },
      { label: "DISPLAY", action: () => this.display() },
      { label: "REST", action: () => this.openRest("magic") },
      { label: "EXIT", action: () => this.setMode("camp") },
    ]);
    this.alterBar = new MenuBar(
      [
        { label: "ORDER", action: () => this.reorder([]) },
        { label: "DROP", visible: () => ctx.party.length > 1, action: () => this.drop() },
        { label: "SPEED", action: () => this.setMode("speed") },
        { label: "ICON", action: () => this.game.push(new IconEditor(me(), () => this.game.pop())) },
        { label: "PICS", action: () => this.setMode("pics") },
        { label: "EXIT", action: () => this.setMode("camp") },
      ],
      "ALTER:",
    );
    this.saveBar = new MenuBar([
      { label: "SAVE GAME", action: () => this.setMode("slots") },
      { label: "EXIT", action: () => this.setMode("camp") },
    ]);
    this.slotBar = new MenuBar(
      [
        ...SAVE_SLOTS.map((slot) => ({ label: slot, action: () => this.saveTo(slot) })),
        { label: "EXIT", hotkey: "X", action: () => this.setMode("camp") },
      ],
      "SAVE GAME:",
    );
    this.restBar = new MenuBar([
      { label: "REST", action: () => this.startRest() },
      { label: "INCREASE", action: () => this.changeRest(REST_TICK) },
      { label: "DECREASE", action: () => this.changeRest(-REST_TICK) },
      { label: "EXIT", action: () => this.closeRest() },
    ]);
    this.speedBar = new MenuBar([
      { label: "SLOWER", action: () => this.setSpeed(ctx.settings.speed + 1) },
      { label: "FASTER", action: () => this.setSpeed(ctx.settings.speed - 1) },
      { label: "EXIT", action: () => this.setMode("alter") },
    ]);
    this.setSpeed(ctx.settings.speed);
    const toggle = (what: string, key: "picsCharacters" | "picsMonsters"): MenuItem => ({
      get label() {
        return `${what} ${ctx.settings[key] ? "ON" : "OFF"}`;
      },
      action: () => (ctx.settings[key] = !ctx.settings[key]),
    });
    this.picsBar = new MenuBar(
      [toggle("CHARACTERS", "picsCharacters"), toggle("MONSTERS", "picsMonsters"), { label: "EXIT", action: () => this.setMode("alter") }],
      "PICS:",
    );
  }

  // ------------------------------------------------------------ for tests

  get showing(): Mode {
    return this.mode;
  }

  /** The character the commands are for. */
  get selected(): Character {
    return this.ctx.party[this.member]!;
  }

  /** The lines of the text window. */
  get message(): readonly string[] {
    return this.lines.filter((l) => l.length > 0);
  }

  /** The command line as text. */
  get commandLine(): string {
    if (this.who) return this.who.prompt;
    if (this.mode === "resting") return "RESTING";
    if (this.mode === "notice") return "PRESS <RETURN> OR BUTTON TO CONTINUE";
    const bar = this.bar();
    if (!bar) return "";
    return [bar.prompt, ...bar.visible.map((i) => i.label)].filter((w) => w.length > 0).join(" ");
  }

  /** The question being asked of the roster, if any. */
  get asking(): WhoPrompt | undefined {
    return this.who;
  }

  // ------------------------------------------------------------------ flow

  private setMode(mode: Mode): void {
    this.mode = mode;
    if (mode === "camp") this.lines = ["", "YOU SET UP CAMP..."];
  }

  private say(...lines: string[]): void {
    this.lines = lines;
  }

  private setSpeed(speed: number): void {
    this.ctx.settings.speed = Math.min(9, Math.max(0, speed));
    this.speedBar.prompt = `GAMESPEED (${this.ctx.settings.speed}) :`;
  }

  private bar(): MenuBar | undefined {
    switch (this.mode) {
      case "camp":
        return this.campBar;
      case "magic":
        return this.magicBar;
      case "alter":
        return this.alterBar;
      case "save":
        return this.saveBar;
      case "slots":
        return this.slotBar;
      case "rest":
        return this.restBar;
      case "speed":
        return this.speedBar;
      case "pics":
        return this.picsBar;
      case "ask":
        return this.question;
      default:
        return undefined;
    }
  }

  /** Ask a yes-or-no question on the command line; NO is highlighted first. */
  private ask(prompt: string, yes: () => void, no: () => void): void {
    const back = this.mode;
    const answer = (then: () => void) => () => {
      this.question = undefined;
      this.mode = back;
      then();
    };
    this.question = new MenuBar([{ label: "YES", action: answer(yes) }, { label: "NO", action: answer(no) }], prompt);
    this.question.select(this.question.items[1]!);
    this.mode = "ask";
  }

  // ------------------------------------------------------------------ magic

  private cast(): void {
    castFromMemory(this.game, {
      caster: this.selected,
      party: this.ctx.party,
      rng: this.ctx.rng,
      ask: (prompt) => (this.who = prompt),
      say: (text) => this.say("", text),
      done: () => this.ctx.onPartyChanged?.(),
    });
  }

  /** DISPLAY: the magic at work on one character, or on each in turn. [C64] `camp-display.png` */
  private display(): void {
    this.who = new WhoPrompt("DISPLAY SPELLS ON WHOM?", this.ctx.party, ["THE WHOLE PARTY", "EXIT"], (pick) => {
      this.who = undefined;
      if (pick === "EXIT") return;
      const whom = typeof pick === "string" ? [...this.ctx.party] : [pick];
      // The last page is pushed first, so the first character is on top.
      for (const ch of whom.reverse()) {
        this.game.push(new TextScreen(this.game, [`${ch.name} IS AFFECTED BY:`, "", ...effectNames(ch).map((n) => `  ${n}`)]));
      }
    });
  }

  // ------------------------------------------------------------------- rest

  private openRest(from: Mode): void {
    this.restFrom = from;
    this.restTime = restNeeded(this.ctx.party);
    this.mode = "rest";
    this.say(restTimeText(this.restTime));
  }

  private changeRest(minutes: number): void {
    this.restTime = Math.min(REST_MAX, Math.max(0, this.restTime + minutes));
    this.say(restTimeText(this.restTime));
  }

  private closeRest(): void {
    this.setMode(this.restFrom);
    if (this.restFrom !== "camp") this.lines = [];
  }

  private startRest(): void {
    if (this.restTime <= 0) return;
    this.progress = { left: this.restTime, rested: 0 };
    this.carry = 0;
    this.mode = "resting";
  }

  /** One tick of rest. Returns false once the rest is over. */
  private tick(): boolean {
    if (this.progress.left <= 0) return false;
    const result = restTick(this.ctx.party, this.progress, this.rules, this.ctx.rng);
    this.ctx.clock.advance(REST_TICK);
    const news = result.memorised.map((m) => `${m.who.name} HAS MEMORIZED ${SPELLS[m.spell].name}`);
    // The rest time on the first row, the latest news under it.
    this.lines = [restTimeText(this.progress.left), ...[...this.lines.slice(1), ...news].slice(-4)];
    if (result.interrupted) {
      this.interrupted = true;
      this.mode = "notice";
      this.lines = ["", "THE PARTY IS RUDELY INTERRUPTED!"];
      return false;
    }
    if (this.progress.left <= 0) {
      this.endRest();
      return false;
    }
    return true;
  }

  private endRest(): void {
    this.restTime = 0;
    this.mode = this.restFrom === "magic" ? "magic" : "camp";
    this.ctx.onPartyChanged?.();
  }

  /** Rest to the end at once, or until something interrupts it. For tests and for the impatient. */
  finishRest(): void {
    for (let i = 0; i < 100_000 && this.mode === "resting" && this.tick(); i++);
  }

  // ------------------------------------------------------------------ alter

  /** ORDER: `WHO TAKES POSITION #1?` and so on down the line. [C64] `camp-alter-order.png` */
  private reorder(picked: Character[]): void {
    const { party } = this.ctx;
    if (picked.length === party.length) {
      party.splice(0, party.length, ...picked);
      this.member = 0;
      this.ctx.onPartyChanged?.();
      return;
    }
    this.who = new WhoPrompt(`WHO TAKES POSITION #${picked.length + 1}?`, party, ["EXIT"], (pick) => {
      this.who = undefined;
      if (typeof pick === "string") return;
      // Someone already placed cannot be placed again.
      this.reorder(picked.includes(pick) ? picked : [...picked, pick]);
    });
  }

  /** DROP: take a character out of the party. The question before it is the remake's. [Decision] */
  private drop(): void {
    this.who = new WhoPrompt("DROP WHICH CHARACTER?", this.ctx.party, ["EXIT"], (pick) => {
      this.who = undefined;
      if (typeof pick === "string") return;
      this.ask(
        `DROP ${pick.name}:`,
        () => {
          const at = this.ctx.party.indexOf(pick);
          if (at >= 0 && this.ctx.party.length > 1) this.ctx.party.splice(at, 1);
          this.member = Math.min(this.member, this.ctx.party.length - 1);
          this.ctx.onPartyChanged?.();
        },
        () => {},
      );
    });
  }

  private saveTo(slot: SaveSlot): void {
    const ok = this.ctx.saves!.save(slot, this.ctx.makeSave!());
    this.setMode("camp");
    this.say("", ok ? `GAME SAVED IN SLOT ${slot}` : "THE GAME COULD NOT BE SAVED");
  }

  // ----------------------------------------------------------------- input

  onKey(key: string): void {
    if (this.who) {
      if (key === "escape") this.who = undefined;
      else this.who.handleKey(key);
      return;
    }
    if (this.mode === "notice") {
      if (key === "enter" || key === "space" || key === "escape") this.closeNotice();
      return;
    }
    if (this.mode === "resting") {
      // Any key offers to break the rest off. [FAQ] code walk-through
      this.ask(
        "STOP RESTING?",
        () => this.endRest(),
        () => {},
      );
      return;
    }
    if (this.mode === "ask") {
      if (key === "escape") this.question?.hotkey("N");
      else this.question?.handleKey(key);
      return;
    }
    if (this.mode === "rest") {
      // An hour or a day at a time, for long rests. [Decision]
      if (key === "pageup") this.changeRest(60);
      else if (key === "pagedown") this.changeRest(-60);
      else if (key === "home") this.changeRest(24 * 60);
      else if (key === "end") this.changeRest(-24 * 60);
      else if (key === "escape") this.closeRest();
      else this.restBar.handleKey(key);
      return;
    }
    if (key === "up") this.member = (this.member + this.ctx.party.length - 1) % this.ctx.party.length;
    else if (key === "down") this.member = (this.member + 1) % this.ctx.party.length;
    else if (key === "escape") {
      if (this.mode === "camp") this.leave();
      else if (this.mode === "speed" || this.mode === "pics") this.setMode("alter");
      else this.setMode("camp");
    } else this.bar()?.handleKey(key);
  }

  private leave(): void {
    this.game.pop();
    this.ctx.onClose?.();
  }

  private closeNotice(): void {
    if (!this.interrupted) {
      this.setMode("camp");
      return;
    }
    this.game.pop();
    this.ctx.onPartyChanged?.();
    this.ctx.onInterrupted?.();
  }

  onPointer(p: Pointer): void {
    if (this.who) {
      this.who.click(p.x, p.y);
      return;
    }
    if (this.mode === "notice") {
      this.closeNotice();
      return;
    }
    if (this.mode === "resting") {
      this.onKey("space");
      return;
    }
    if (p.row === MENU_ROW) {
      this.bar()?.click(p.col);
      return;
    }
    const row = rosterRowAt(p.x, p.y);
    if (row !== undefined && row < this.ctx.party.length) this.member = row;
  }

  update(dtMs: number): void {
    if (this.mode !== "resting") return;
    this.carry += (dtMs * TICKS_PER_SECOND) / 1000;
    while (this.carry >= 1 && this.mode === "resting") {
      this.carry -= 1;
      if (!this.tick()) break;
    }
  }

  // --------------------------------------------------------------- drawing

  draw(screen: Screen): void {
    screen.clear(EXPLORE.background);
    drawFrame(screen, EXPLORE.lines);
    drawCampPicture(screen, EXPLORE.picture);
    const { text } = EXPLORE;
    if (this.who) this.who.draw(screen);
    else drawRoster(screen, this.ctx.party, this.member);
    this.lines.slice(0, text.rows).forEach((line, i) => screen.text(text.col, text.row + i, line, C.Green));
    if (this.who) return;

    const bar = this.bar();
    if (bar) bar.draw(screen, MENU_ROW, { ...MENU_COLOURS, prompt: C.Green });
    else {
      screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
      screen.text(0, MENU_ROW, this.commandLine, this.mode === "notice" ? C.White : C.Green);
    }
  }
}
