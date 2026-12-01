import { type Area, DX, DY, type Passage, type Position, turn } from "./area";

/** The square `depth` steps ahead of a position and `lateral` steps to its right (negative: left). */
export function cellAhead(pos: Position, depth: number, lateral: number): { x: number; y: number } {
  const right = turn(pos.facing, 1);
  return {
    x: pos.x + DX[pos.facing]! * depth + DX[right]! * lateral,
    y: pos.y + DY[pos.facing]! * depth + DY[right]! * lateral,
  };
}

export function turnLeft(pos: Position): Position {
  return { ...pos, facing: turn(pos.facing, -1) };
}

export function turnRight(pos: Position): Position {
  return { ...pos, facing: turn(pos.facing, 1) };
}

export function turnAround(pos: Position): Position {
  return { ...pos, facing: turn(pos.facing, 2) };
}

export interface StepResult {
  pos: Position;
  /** Missing when the party moved; otherwise what stopped it. */
  blockedBy?: Exclude<Passage, "open">;
}

/** Try to walk one square in the facing direction. */
export function stepForward(area: Area, pos: Position): StepResult {
  const passage = area.passage(pos.x, pos.y, pos.facing);
  if (passage !== "open") return { pos, blockedBy: passage };
  return { pos: { ...pos, ...cellAhead(pos, 1, 0) } };
}
