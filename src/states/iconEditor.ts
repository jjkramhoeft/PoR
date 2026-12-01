import {
  ICON_COLOUR_PARTS,
  ICON_HEADS,
  ICON_WEAPONS,
  type IconColourPart,
  type IconLook,
  type IconPose,
  cloneIcon,
  iconColours,
  iconSprite,
  stepIconColour,
} from "../art/icons";
import type { GameState, Pointer } from "../core/game";
import { drawFrame } from "../gfx/frame";
import { C, PALETTE_NAMES } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import type { Character } from "../rules/character";
import { COMBAT, FULLSCREEN, MENU_ROW } from "../ui/layout";
import { MenuBar, type MenuItem } from "../ui/menu";

/** Where the two poses stand, in cells. [C64] */
const READY_COL = 4;
const ACTION_COL = 10;
const NEW_ROW = 3;
const OLD_ROW = 10;

/** A part being stepped through with Left and Right. */
interface Chooser {
  label: string;
  step: (delta: number) => void;
  describe: () => string;
}

function wrap(value: number, count: number): number {
  return ((value % count) + count) % count;
}

/**
 * The combat-icon editor: PARTS changes the weapon and the head, COLOR the
 * colour of each part, SIZE switches between a large and a small figure.
 * A chooser steps with Left and Right; Return accepts, Space aborts. NEW is
 * the icon being tried, OLD the one accepted so far. [C64]
 */
export class IconEditor implements GameState {
  readonly name = "icon-editor";
  /** The icon as accepted so far. */
  private accepted: IconLook;
  /** The icon with the change being tried. */
  private trial: IconLook;
  private readonly main: MenuBar;
  private readonly parts: MenuBar;
  private readonly colours: MenuBar;
  private readonly size: MenuBar;
  private menu: MenuBar;
  private chooser: Chooser | undefined;

  constructor(
    readonly character: Character,
    private readonly done: () => void,
  ) {
    this.accepted = cloneIcon(character.icon);
    this.trial = cloneIcon(character.icon);
    const back: MenuItem = { label: "EXIT", action: () => (this.menu = this.main) };
    this.main = new MenuBar(
      [
        { label: "PARTS", action: () => (this.menu = this.parts) },
        { label: "COLOR", action: () => (this.menu = this.colours) },
        { label: "SIZE", action: () => (this.menu = this.size) },
        { label: "EXIT", action: () => this.exit() },
      ],
      "ICON:",
    );
    this.parts = new MenuBar([
      {
        label: "WEAPON",
        action: () =>
          this.choose("WEAPON", (d) => (this.trial.weapon = wrap(this.trial.weapon + d, ICON_WEAPONS.length)), () => ICON_WEAPONS[this.trial.weapon]!.name),
      },
      {
        label: "HEAD",
        action: () =>
          this.choose("HEAD", (d) => (this.trial.head = wrap(this.trial.head + d, ICON_HEADS.length)), () => ICON_HEADS[this.trial.head]!.name),
      },
      back,
    ]);
    this.colours = new MenuBar([...ICON_COLOUR_PARTS.map((part) => this.colourItem(part)), back]);
    // SIZE offers the size the figure does not have.
    const resize = (to: IconLook["size"]) => () => {
      this.trial.size = to;
      this.accepted = cloneIcon(this.trial);
    };
    this.size = new MenuBar(
      [
        { label: "LARGE", visible: () => this.trial.size === "small", action: resize("large") },
        { label: "SMALL", visible: () => this.trial.size === "large", action: resize("small") },
        back,
      ],
      "SIZE:",
    );
    this.menu = this.main;
  }

  /** The icon as it would be saved right now. */
  get icon(): IconLook {
    return this.accepted;
  }

  private colourItem(part: IconColourPart): MenuItem {
    return {
      label: part.toUpperCase(),
      action: () =>
        this.choose(
          `${part.toUpperCase()} COLOR`,
          (d) => (this.trial.colours[part] = stepIconColour(this.trial.colours[part], d)),
          () => PALETTE_NAMES[this.trial.colours[part]] ?? "",
        ),
    };
  }

  private choose(label: string, step: (delta: number) => void, describe: () => string): void {
    this.chooser = { label, step, describe };
  }

  private exit(): void {
    this.character.icon = cloneIcon(this.accepted);
    this.done();
  }

  onKey(key: string): void {
    const chooser = this.chooser;
    if (chooser) {
      if (key === "left") chooser.step(-1);
      else if (key === "right") chooser.step(1);
      else if (key === "enter") {
        this.accepted = cloneIcon(this.trial);
        this.chooser = undefined;
      } else if (key === "space" || key === "escape") {
        this.trial = cloneIcon(this.accepted);
        this.chooser = undefined;
      }
      return;
    }
    if (key === "escape") {
      if (this.menu === this.main) this.exit();
      else this.menu = this.main;
    } else this.menu.handleKey(key);
  }

  onPointer(p: Pointer): void {
    const chooser = this.chooser;
    if (!chooser) {
      if (p.row === MENU_ROW) this.menu.click(p.col);
      return;
    }
    // In a chooser the left and right halves of the screen step, the command line accepts.
    if (p.row === MENU_ROW) this.onKey("enter");
    else chooser.step(p.col < 20 ? -1 : 1);
  }

  draw(screen: Screen): void {
    screen.clear(C.Black);
    screen.fillRect(0, 0, 320, MENU_ROW * 8, COMBAT.background);
    drawFrame(screen, FULLSCREEN.lines);

    const pair = (title: string, row: number, look: IconLook): void => {
      screen.text(7, row - 2, title, C.LightGreen);
      const pose = (col: number, which: IconPose): void =>
        screen.blit(iconSprite(look, which), col * 8, row * 8, iconColours(look));
      pose(READY_COL, "ready");
      pose(ACTION_COL, "action");
      screen.text(3, row + 3, "READY", C.LightGreen);
      screen.text(9, row + 3, "ACTION", C.LightGreen);
    };
    pair("NEW", NEW_ROW, this.trial);
    pair("OLD", OLD_ROW, this.accepted);

    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    if (this.chooser) {
      screen.text(3, 16, `${this.chooser.label}:`, C.White);
      screen.text(3, 17, this.chooser.describe(), C.LightGreen);
      screen.text(0, MENU_ROW, "LEFT, RIGHT, <CR> TO ACCEPT, <SP> ABORT", C.Green);
    } else this.menu.draw(screen);
  }
}
