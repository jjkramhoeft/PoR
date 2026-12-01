/**
 * The seeded random-number generator every rule uses, so a fight can be
 * replayed exactly in a test. Algorithm: mulberry32.
 */
export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** A float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** An integer from `min` to `max`, both included. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** The sum of `count` dice with `sides` sides, e.g. roll(3, 6) for 3d6. */
  roll(count: number, sides: number): number {
    let total = 0;
    for (let i = 0; i < count; i++) total += this.int(1, sides);
    return total;
  }

  /** True with probability `p`. */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** The generator's state, for saving. */
  get seed(): number {
    return this.state;
  }
}
