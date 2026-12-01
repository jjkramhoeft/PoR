import type { Battlefield, Point } from "./battlefield";

/**
 * The squares a spell covers. [FAQ 8.1] An area given as a diameter is a
 * rounded blob around the aimed-at square:
 *
 *     diameter 3    diameter 5     diameter 7
 *                                     ***
 *                      ***           *****
 *        ***          *****         *******
 *        *X*          **X**         ***X***
 *        ***          *****         *******
 *                      ***           *****
 *                                     ***
 *
 * A wall between the middle and a square keeps the effect out of it.
 */

/** Half-widths of the rows of each blob, from the top row down. */
const BLOBS: Readonly<Record<number, readonly number[]>> = {
  3: [1, 1, 1],
  5: [1, 2, 2, 2, 1],
  7: [1, 2, 3, 3, 3, 2, 1],
};

/** The squares of a blob, whatever stands on the field. */
export function blob(centre: Point, diameter: number): Point[] {
  const rows = BLOBS[diameter] ?? BLOBS[3]!;
  const half = (rows.length - 1) / 2;
  const out: Point[] = [];
  rows.forEach((width, r) => {
    for (let dx = -width; dx <= width; dx++) out.push({ x: centre.x + dx, y: centre.y + r - half });
  });
  return out;
}

/** A blob on a battlefield: floor squares the middle can be seen from. */
export function blobOn(field: Battlefield, centre: Point, diameter: number): Point[] {
  return blob(centre, diameter).filter((p) => !field.isWall(p.x, p.y) && field.lineOfSight(centre, p));
}

/** Stinking Cloud: two by two squares with the aimed-at square at the top left. [FAQ 8.3.2] */
export function cloud(field: Battlefield, at: Point): Point[] {
  return [at, { x: at.x + 1, y: at.y }, { x: at.x, y: at.y + 1 }, { x: at.x + 1, y: at.y + 1 }].filter(
    (p) => !field.isWall(p.x, p.y),
  );
}

/**
 * Lightning Bolt: it starts on the aimed-at square and runs on away from
 * the caster for `length` squares more. A wall sends it straight back the
 * way it came, so a square can be struck twice and the bolt can reach the
 * caster. [FAQ 8.3.3] The squares are returned in the order they are struck.
 */
export function bolt(field: Battlefield, from: Point, at: Point, length: number): Point[] {
  const dx = at.x - from.x;
  const dy = at.y - from.y;
  const longest = Math.max(Math.abs(dx), Math.abs(dy));
  if (longest === 0 || field.isWall(at.x, at.y)) return [];
  const path: Point[] = [{ x: at.x, y: at.y }];
  // Walk the line through the caster and the target; `t` counts squares along it from the target.
  const pointAt = (t: number): Point => ({ x: Math.round(at.x + (dx * t) / longest), y: Math.round(at.y + (dy * t) / longest) });
  let t = 0;
  let step = 1;
  for (let left = length; left > 0; left--) {
    const next = pointAt(t + step);
    if (field.isWall(next.x, next.y)) {
      if (step < 0) break;
      // Reflected: the square it stands on is struck again on the way back.
      step = -1;
      path.push(pointAt(t));
      continue;
    }
    t += step;
    path.push(next);
  }
  return path;
}
