import { buildTestArea } from "../demo/testArea";
import { buildTestLair, buildTestWilds } from "../demo/testWilds";
import type { AreaData } from "./area";
import type { OverlandData } from "./overland";

/**
 * The areas of the game by their id, so a saved game can say where the
 * party is. Until the game's own areas are built there is one: the test
 * grounds.
 */
const BUILDERS: Readonly<Record<string, () => AreaData>> = {
  "test-grounds": buildTestArea,
  "test-lair": buildTestLair,
};

/** The overland maps, by id. */
const OVERLANDS: Readonly<Record<string, () => OverlandData>> = {
  "test-wilds": buildTestWilds,
};

/** A fresh copy of an overland map, or undefined for an id that is not one. */
export function overlandById(id: string): OverlandData | undefined {
  return OVERLANDS[id]?.();
}

/** Add an overland map to the registry, for content packs and tests. */
export function registerOverland(id: string, build: () => OverlandData): void {
  (OVERLANDS as Record<string, () => OverlandData>)[id] = build;
}

/** A fresh copy of an area, or undefined for an id that is not known. */
export function areaById(id: string): AreaData | undefined {
  return BUILDERS[id]?.();
}

/** Add areas to the registry, for content packs and tests. */
export function registerArea(id: string, build: () => AreaData): void {
  (BUILDERS as Record<string, () => AreaData>)[id] = build;
}
