import { buildTestArea } from "../demo/testArea";
import type { AreaData } from "./area";

/**
 * The areas of the game by their id, so a saved game can say where the
 * party is. Until the game's own areas are built there is one: the test
 * grounds.
 */
const BUILDERS: Readonly<Record<string, () => AreaData>> = {
  "test-grounds": buildTestArea,
};

/** A fresh copy of an area, or undefined for an id that is not known. */
export function areaById(id: string): AreaData | undefined {
  return BUILDERS[id]?.();
}

/** Add areas to the registry, for content packs and tests. */
export function registerArea(id: string, build: () => AreaData): void {
  (BUILDERS as Record<string, () => AreaData>)[id] = build;
}
