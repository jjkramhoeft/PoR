import type { Game, GameState, Pointer } from "../core/game";
import type { Rng } from "../core/rng";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Character, armourClass } from "../rules/character";
import { CLASSES, type ClassId } from "../rules/classes";
import { TRAINING_COST, canTrain, train } from "../rules/levels";
import { changeUp, pay } from "../rules/money";
import { SPELLS, SPELL_IDS, STARTING_BOOK, type SpellId, spellSlots } from "../rules/spells";
import { FULLSCREEN, MENU_ROW } from "../ui/layout";
import { ListMenu } from "../ui/menu";
import { Picker } from "./picker";
import { CharacterSheet } from "./sheet";

/** The party may take two hirelings besides its own six. [FAQ 4.2] */
export const NPC_PLACES = 2;

export interface HallOptions {
  party: Character[];
  rng: Rng;
  /** The classes trained here; each hall of New Phlan trains one. */
  classes: readonly ClassId[];
  /** Those who can be hired here, each a fresh character when asked for. [FAQ 4.2] */
  hirelings?: readonly (() => Character)[];
  onClose: () => void;
  onChanged?: () => void;
}

type Mode = "menu" | "who";

/**
 * A training hall. [C64] `hall-menu.png` On the C64 it is the party menu
 * with one more line, `TRAIN CHARACTER`; the remake's hall has the lines
 * that matter to a party on the road: train, view, hire, dismiss and
 * leave. `[Decision]` `TRAIN CHARACTER` asks `WHO TRAINS?` with the names
 * and `EXIT`. [C64]
 *
 * Training a level takes the experience for it and 1,000 gold, and gives
 * one level in one class at a visit. A magic-user who gains a level picks
 * a new spell for its book. [FAQ 7.4], [FAQ 7.7.3]
 */
export class TrainingHall implements GameState {
  readonly name = "hall";
  private mode: Mode = "menu";
  private index = 0;
  private purpose: "train" | "view" | "remove" = "train";
  private lines: string[] = [];
  private readonly menu: ListMenu;

  constructor(
    private readonly game: Game,
    private readonly o: HallOptions,
  ) {
    const ask = (purpose: "train" | "view" | "remove") => () => {
      this.purpose = purpose;
      this.index = 0;
      this.mode = "who";
      this.lines = [];
    };
    this.menu = new ListMenu([
      { label: "TRAIN CHARACTER", action: ask("train") },
      { label: "VIEW CHARACTER", action: ask("view") },
      {
        label: "ADD CHARACTER TO PARTY",
        visible: () => (o.hirelings?.length ?? 0) > 0 && o.party.filter((ch) => ch.npc).length < NPC_PLACES,
        action: () => this.hire(),
      },
      { label: "REMOVE CHARACTER FROM PARTY", visible: () => o.party.length > 1, action: ask("remove") },
      {
        label: "BEGIN ADVENTURING",
        action: () => {
          this.game.pop();
          this.o.onClose();
        },
      },
    ]);
  }

  // ------------------------------------------------------------ for tests

  get showing(): Mode {
    return this.mode;
  }

  get message(): readonly string[] {
    return this.lines;
  }

  get commandLine(): string {
    if (this.mode === "menu") return "";
    return this.purpose === "train" ? "WHO TRAINS?" : this.purpose === "view" ? "VIEW WHOM?" : "REMOVE WHOM?";
  }

  get choices(): string[] {
    return this.menu.visible.map((i) => i.label);
  }

  // ------------------------------------------------------------------ flow

  private pick(): void {
    const ch = this.o.party[this.index];
    this.mode = "menu";
    if (!ch) return;
    if (this.purpose === "view") this.game.push(new CharacterSheet(this.game, ch, { party: this.o.party }));
    else if (this.purpose === "remove") {
      if (this.o.party.length > 1) this.o.party.splice(this.index, 1);
      this.o.onChanged?.();
    } else this.train(ch);
  }

  /**
   * Train a character in the first of the hall's classes it is ready for.
   * One who is not ready, or cannot pay, is sent away with nothing said,
   * as on the C64. [C64]
   */
  private train(ch: Character): void {
    if (ch.status !== "okay") return;
    const cls = this.o.classes.find((c) => canTrain(ch, c));
    if (!cls || !pay(ch, TRAINING_COST)) return;
    changeUp(ch);
    const before = spellSlots(ch, "magic-user");
    const gained = train(ch, cls, this.o.rng);
    const level = ch.levels[ch.classes.indexOf(cls)]!;
    this.lines = [`${ch.name} IS NOW A LEVEL ${level} ${CLASSES[cls].name}`, `AND GAINS ${gained} HIT POINTS.`];
    this.o.onChanged?.();
    if (cls === "magic-user") this.learnSpell(ch, before);
  }

  /** A magic-user adds one spell of its choice to its book for the level gained. [FAQ 7.7.3] */
  private learnSpell(ch: Character, before: readonly number[]): void {
    const slots = spellSlots(ch, "magic-user");
    void before;
    const book = ch.book ?? [...STARTING_BOOK];
    const open = SPELL_IDS.filter((id) => {
      const s = SPELLS[id];
      return s.cls === "magic-user" && slots[s.level - 1]! > 0 && !book.includes(id);
    });
    if (open.length === 0) return;
    this.game.push(
      new Picker(this.game, {
        title: ch.name,
        subtitle: "PICK A SPELL TO LEARN",
        items: () => open.map((id) => ({ label: SPELLS[id].name, note: `LEVEL ${SPELLS[id].level}` })),
        verbs: [
          {
            label: "LEARN",
            action: (i) => {
              ch.book = [...book, open[i] as SpellId];
              this.game.pop();
              this.o.onChanged?.();
            },
          },
        ],
        // Leaving without a choice gives it up. [Decision]
      }),
    );
  }

  /** Hire: the hirelings on offer, as a list. They join as party members the computer plays. [FAQ 4.2] */
  private hire(): void {
    const offered = (this.o.hirelings ?? []).map((make) => make());
    this.game.push(
      new Picker(this.game, {
        title: "FOR HIRE",
        items: () => offered.map((ch) => ({ label: ch.name, note: `LEVEL ${ch.levels.join("/")} ${ch.classes.map((c) => CLASSES[c].name).join("/")}` })),
        verbs: [
          {
            label: "HIRE",
            action: (i) => {
              const ch = offered[i]!;
              this.game.pop();
              if (this.o.party.some((p) => p.name === ch.name)) return;
              this.o.party.push({ ...ch, npc: true });
              this.lines = [`${ch.name} JOINS THE PARTY.`];
              this.o.onChanged?.();
            },
          },
        ],
      }),
    );
  }

  onKey(key: string): void {
    if (this.mode === "who") {
      const rows = this.o.party.length + 1;
      if (key === "up") this.index = (this.index + rows - 1) % rows;
      else if (key === "down") this.index = (this.index + 1) % rows;
      else if (key === "escape") this.mode = "menu";
      else if (key === "enter" || key === "space") this.pick();
      return;
    }
    if (key === "escape") {
      this.game.pop();
      this.o.onClose();
    } else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    if (this.mode === "who") {
      const row = p.row - 2;
      if (row >= 0 && row <= this.o.party.length) {
        this.index = row;
        this.pick();
      }
      return;
    }
    this.menu.click(p.col, p.row, 2, this.o.party.length + 2);
  }

  draw(screen: Screen): void {
    screen.clear(FULLSCREEN.background);
    drawFrame(screen, FULLSCREEN.lines);
    const { party } = this.o;
    screen.text(1, 1, "NAME", C.White);
    screen.text(33, 1, "AC HP", C.White);
    party.forEach((ch, i) => {
      const picked = this.mode === "who" && i === this.index;
      screen.text(1, 2 + i, ch.name, picked ? C.White : ch.npc ? C.LightBlue : C.Cyan);
      const ac = String(armourClass(ch));
      const hp = String(ch.hp);
      screen.text(35 - ac.length, 2 + i, ac, C.Green);
      screen.text(38 - hp.length, 2 + i, hp, ch.hp < ch.hpMax ? C.Yellow : C.Green);
    });
    if (this.mode === "who") {
      screen.text(1, 2 + party.length, "EXIT", this.index >= party.length ? C.White : C.Green);
    } else this.menu.draw(screen, 2, party.length + 2);
    this.lines.forEach((line, i) => screen.text(1, 20 + i, line, C.Green));
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, this.commandLine, C.Green);
  }
}
