import { C } from "../gfx/palette";
import type { Screen } from "../gfx/screen";
import { type Character, armourClass } from "../rules/character";
import { EXPLORE, MENU_ROW } from "./layout";

/**
 * The party list of the exploration layout: names with armour class and
 * hit points, the chosen one in white. Names of those who are down are
 * red, with their hit points. [C64] Extra rows, such as `THE WHOLE PARTY`
 * and `EXIT`, follow the names when a question is being asked.
 */
export function drawRoster(screen: Screen, party: readonly Character[], selected: number, extra: readonly string[] = []): void {
  const { roster } = EXPLORE;
  screen.textPx(roster.col * 8, roster.headerY, "NAME", C.White);
  screen.textPx((roster.acEndCol - 1) * 8, roster.headerY, "AC", C.White);
  screen.textPx((roster.hpEndCol - 1) * 8, roster.headerY, "HP", C.White);
  party.slice(0, roster.maxRows).forEach((ch, i) => {
    const y = roster.firstY + i * 8;
    const ac = String(armourClass(ch));
    const hp = String(ch.hp);
    const down = ch.status !== "okay";
    screen.textPx(roster.col * 8, y, ch.name, i === selected ? C.White : down ? C.Red : C.Cyan);
    screen.textPx((roster.acEndCol - ac.length + 1) * 8, y, ac, C.Green);
    screen.textPx((roster.hpEndCol - hp.length + 1) * 8, y, hp, down ? C.Red : ch.hp < ch.hpMax ? C.Yellow : C.Green);
  });
  extra.forEach((label, i) => {
    const row = party.length + i;
    screen.textPx(roster.col * 8, roster.firstY + row * 8, label, row === selected ? C.White : C.Green);
  });
}

/** The roster row under a click, or undefined. */
export function rosterRowAt(x: number, y: number): number | undefined {
  const { roster } = EXPLORE;
  if (x < roster.col * 8 || y < roster.firstY) return undefined;
  return Math.floor((y - roster.firstY) / 8);
}

/**
 * A question answered by picking from the roster: `WHO TAKES POSITION #1?`,
 * `DISPLAY SPELLS ON WHOM?`. [C64] Up and Down move the highlight, Return
 * picks. The question stands on the command line in green.
 */
export class WhoPrompt {
  index = 0;

  constructor(
    readonly prompt: string,
    readonly party: readonly Character[],
    /** Rows after the names, such as `EXIT`. */
    readonly extra: readonly string[],
    private readonly onPick: (pick: Character | string) => void,
  ) {}

  private get rows(): number {
    return this.party.length + this.extra.length;
  }

  /** The row that is highlighted, as a character or the words of an extra row. */
  get selected(): Character | string {
    return this.party[this.index] ?? this.extra[this.index - this.party.length]!;
  }

  pick(): void {
    this.onPick(this.selected);
  }

  handleKey(key: string): void {
    if (key === "up") this.index = (this.index + this.rows - 1) % this.rows;
    else if (key === "down") this.index = (this.index + 1) % this.rows;
    else if (key === "enter" || key === "space") this.pick();
  }

  /** A click on a row picks it. */
  click(x: number, y: number): void {
    const row = rosterRowAt(x, y);
    if (row === undefined || row >= this.rows) return;
    this.index = row;
    this.pick();
  }

  draw(screen: Screen): void {
    drawRoster(screen, this.party, this.index, this.extra);
    screen.fillRect(0, MENU_ROW * 8, 320, 8, C.Black);
    screen.text(0, MENU_ROW, this.prompt, C.Green);
  }
}
