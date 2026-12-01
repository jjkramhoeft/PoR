import { Screen } from "../gfx/screen";

/** A click or tap, in screen pixels and in cells of the 40x25 grid. */
export interface Pointer {
  x: number;
  y: number;
  col: number;
  row: number;
}

/**
 * One screen of the game (title, exploration, combat, a character sheet...).
 * The state on top of the stack gets all input and is the one drawn.
 */
export interface GameState {
  readonly name: string;
  /** Called when the state becomes the top of the stack, also when a state above it is popped. */
  onEnter?(): void;
  /** Called when the state stops being the top of the stack. */
  onExit?(): void;
  onKey?(key: string): void;
  onPointer?(pointer: Pointer): void;
  update?(dtMs: number): void;
  draw(screen: Screen): void;
}

/**
 * The state stack. Modal screens (character sheet, item list) are pushed on
 * top of the screen that opened them and popped to return to it.
 */
export class Game {
  readonly screen = new Screen();
  private readonly stack: GameState[] = [];

  get top(): GameState | undefined {
    return this.stack[this.stack.length - 1];
  }

  get depth(): number {
    return this.stack.length;
  }

  push(state: GameState): void {
    this.top?.onExit?.();
    this.stack.push(state);
    state.onEnter?.();
  }

  /** Remove the top state and return to the one below it. The bottom state is never popped. */
  pop(): void {
    if (this.stack.length <= 1) return;
    this.stack.pop()!.onExit?.();
    this.top?.onEnter?.();
  }

  /** Swap the top state for another. */
  replace(state: GameState): void {
    this.stack.pop()?.onExit?.();
    this.stack.push(state);
    state.onEnter?.();
  }

  key(key: string): void {
    this.top?.onKey?.(key);
  }

  pointer(pointer: Pointer): void {
    this.top?.onPointer?.(pointer);
  }

  update(dtMs: number): void {
    this.top?.update?.(dtMs);
  }

  draw(): void {
    this.top?.draw(this.screen);
  }
}
