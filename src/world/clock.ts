/** Game minutes a step takes in the first-person and overhead views. Turning is free. */
export const STEP_MINUTES = 1;
/** A step with Search on, and one LOOK at the current square. */
export const SEARCH_MINUTES = 10;

const DAY = 24 * 60;

/** The game clock: minutes since the adventure began, shown as a 24-hour time. */
export class GameClock {
  constructor(private total = 0) {}

  advance(minutes: number): void {
    if (minutes < 0) throw new Error("GameClock: time only runs forwards");
    this.total += minutes;
  }

  /** Minutes since the start, for saving. */
  get minutes(): number {
    return this.total;
  }

  /** Days begun so far, counting from 1. */
  get day(): number {
    return Math.floor(this.total / DAY) + 1;
  }

  get hour(): number {
    return Math.floor((this.total % DAY) / 60);
  }

  get minute(): number {
    return this.total % 60;
  }

  /** The time as on the status line: `0:07`, `13:40`. */
  toString(): string {
    return `${this.hour}:${String(this.minute).padStart(2, "0")}`;
  }
}
