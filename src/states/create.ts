import type { Game, GameState, Pointer } from "../core/game";
import { hasGlyph } from "../gfx/font";
import { drawFrame } from "../gfx/frame";
import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { Session } from "../party/session";
import { ABILITY_IDS, ABILITY_NAMES, type Abilities } from "../rules/abilities";
import { type Character, NAME_MAX } from "../rules/character";
import { type AlignmentId, type ClassId, alignmentOptions, classLabel } from "../rules/classes";
import { classOptions, createCharacter, rollAbilities } from "../rules/creation";
import { GENDERS, type Gender, RACES, RACE_IDS, type RaceId } from "../rules/races";
import { FULLSCREEN } from "../ui/layout";
import { ListMenu, type MenuItem } from "../ui/menu";
import { IconEditor } from "./iconEditor";
import { PortraitEditor, drawSheet } from "./sheet";

type Step = "race" | "gender" | "roll" | "class" | "alignment" | "name" | "save";

/** Top row of every list on these screens. */
const LIST_ROW = 2;
/** Where SAVE? and its answers stand on the finished sheet. [C64] */
const SAVE_COL = 28;
const SAVE_ROW = 13;

/**
 * Rolling up a character, in the C64 order: race, gender, ability roll,
 * class, alignment, name, then SAVE? on the finished sheet. YES saves the
 * character and goes on to the portrait and the combat icon; NO throws it
 * away. Either way the screen comes back to PICK RACE for the next one.
 * Escape steps back one screen.
 */
export class CreateCharacter implements GameState {
  readonly name = "create";
  private step: Step = "race";
  private race: RaceId = "human";
  private gender: Gender = "male";
  private abilities: Abilities | undefined;
  private classes: ClassId[] = [];
  private alignment: AlignmentId = "true neutral";
  private typed = "";
  private note = "";
  private character: Character | undefined;
  private menu!: ListMenu;
  /** Column of the list on screen; the class list sits one cell further left. [C64] */
  private menuCol = 2;

  constructor(
    private readonly game: Game,
    private readonly session: Session,
  ) {
    this.go("race");
  }

  /** The screen being shown, for tests. */
  get current(): Step {
    return this.step;
  }

  /** The scores on the roll screen. */
  get rolled(): Abilities | undefined {
    return this.abilities;
  }

  private go(step: Step): void {
    this.step = step;
    this.note = "";
    this.menuCol = step === "class" ? 1 : 2;
    this.menu = new ListMenu(this.items(step));
  }

  private items(step: Step): MenuItem[] {
    switch (step) {
      case "race":
        return [
          ...RACE_IDS.map((id) => ({
            label: RACES[id].name,
            action: () => {
              this.race = id;
              this.go("gender");
            },
          })),
          { label: "EXIT", action: () => this.game.pop() },
        ];
      case "gender":
        return GENDERS.map((g) => ({
          label: g.toUpperCase(),
          action: () => {
            this.gender = g;
            this.roll();
            this.go("roll");
          },
        }));
      case "roll":
        return [
          { label: "ROLL AGAIN", action: () => this.roll() },
          { label: "KEEP", action: () => this.keepRoll() },
        ];
      case "class":
        return classOptions(this.race, this.abilities!).map((combo) => ({
          label: classLabel(combo),
          action: () => {
            this.classes = combo;
            this.go("alignment");
          },
        }));
      case "alignment":
        return alignmentOptions(this.classes).map((a) => ({
          label: a.toUpperCase(),
          action: () => {
            this.alignment = a;
            this.typed = "";
            this.go("name");
          },
        }));
      case "save":
        return [
          { label: "YES", action: () => this.save() },
          { label: "NO", action: () => this.go("race") },
        ];
      case "name":
        return [];
    }
  }

  private roll(): void {
    this.abilities = rollAbilities(this.race, this.gender, this.session.rng);
    this.note = "";
  }

  private keepRoll(): void {
    if (classOptions(this.race, this.abilities!).length > 0) this.go("class");
    else this.note = "NO CLASS TAKES THESE SCORES";
  }

  private acceptName(): void {
    const name = this.typed.trim();
    if (!name) return;
    if (this.session.roster.nameTaken(name)) {
      this.note = "THAT NAME IS TAKEN";
      return;
    }
    this.character = createCharacter(
      { race: this.race, gender: this.gender, abilities: this.abilities!, classes: this.classes, alignment: this.alignment, name },
      this.session.rng,
      this.session.roster.looks,
    );
    this.go("save");
  }

  private save(): void {
    const ch = this.character!;
    const { game } = this;
    const { roster } = this.session;
    roster.keep(ch);
    // Back at PICK RACE once both editors are done.
    this.go("race");
    game.push(
      new PortraitEditor(ch, () =>
        game.replace(
          new IconEditor(ch, () => {
            roster.persist();
            game.pop();
          }),
        ),
      ),
    );
  }

  private back(): void {
    const previous: Record<Step, Step | undefined> = {
      race: undefined,
      gender: "race",
      roll: "gender",
      class: "roll",
      alignment: "class",
      name: "alignment",
      save: "race",
    };
    const to = previous[this.step];
    if (to) this.go(to);
    else this.game.pop();
  }

  onKey(key: string): void {
    if (key === "escape") {
      this.back();
      return;
    }
    if (this.step !== "name") {
      this.menu.handleKey(key);
      return;
    }
    this.note = "";
    if (key === "enter") this.acceptName();
    else if (key === "backspace") this.typed = this.typed.slice(0, -1);
    else if (this.typed.length < NAME_MAX) {
      const ch = key === "space" ? " " : key;
      // No leading blank, and only what the font can draw.
      if (ch.length === 1 && hasGlyph(ch) && (ch !== " " || this.typed.length > 0)) this.typed += ch;
    }
  }

  onPointer(p: Pointer): void {
    if (this.step === "name") return;
    const [col, row] = this.menuAt();
    this.menu.click(p.col, p.row, col, row);
  }

  /** Top-left cell of the current list. */
  private menuAt(): [col: number, row: number] {
    if (this.step === "roll") return [2, 12];
    if (this.step === "save") return [SAVE_COL, SAVE_ROW + 2];
    return [this.menuCol, LIST_ROW];
  }

  draw(screen: Screen): void {
    if (this.step === "save") {
      drawSheet(screen, this.character!);
      screen.text(SAVE_COL, SAVE_ROW, "SAVE?", C.Green);
    } else {
      screen.clear(FULLSCREEN.background);
      drawFrame(screen, FULLSCREEN.lines);
    }
    const [col, row] = this.menuAt();
    const count = this.menu.visible.length;
    switch (this.step) {
      case "race":
        screen.text(1, row + count + 2, "PICK RACE", C.Green);
        break;
      case "gender":
        screen.text(1, row + count + 2, "PICK GENDER", C.Green);
        break;
      case "class":
        screen.text(1, row + count + 1, "PICK CLASS", C.Green);
        break;
      case "alignment":
        screen.text(1, row + count + 2, "PICK ALIGNMENT", C.Green);
        break;
      case "roll": {
        screen.text(1, 2, `RACE ${RACES[this.race].name}`, C.Green);
        screen.text(1, 3, `GENDER ${this.gender.toUpperCase()}`, C.Green);
        ABILITY_IDS.forEach((id, i) => {
          screen.text(1, 5 + i, ABILITY_NAMES[id], C.Green);
          screen.textRight(16, 5 + i, String(this.abilities![id]), C.Green);
        });
        break;
      }
      case "name":
        screen.text(1, 2, "INPUT NAME OF CHARACTER", C.Green);
        screen.text(2, 3, this.typed, C.Green);
        screen.fillRect((2 + this.typed.length) * 8, 3 * 8, 8, 7, C.Green);
        break;
      case "save":
        break;
    }
    if (this.step !== "name") this.menu.draw(screen, col, row);
    if (this.note) screen.text(1, 22, this.note, C.Yellow);
  }
}
