import type { Step } from "../events/script";
import { C } from "../gfx/palette";
import { type AreaData, E } from "../world/area";
import { AreaBuilder } from "../world/builder";
import type { OverlandData, WildRegion } from "../world/overland";
import { STONE } from "../world/walls";

/**
 * A placeholder wilderness for trying overland travel out: a strip of
 * country with a town on the coast, a ruined keep across a river that
 * cannot be forded at first, a camp in the hills, and two parts with
 * wandering monsters of their own. It is not game content; the tables
 * follow the shape of the original's, with the monsters the test fights
 * have. [FAQ 6.13.2]
 */

const WEST: WildRegion = {
  name: "WESTERN WILDS",
  fromX: 0,
  toX: 11,
  rows: [
    { chances: 4, monster: "kobold", name: "KOBOLDS", divisor: 1, morale: 40, receptive: 30, movement: 6, reduce: 8, extra: "kobold-leader" },
    { chances: 3, monster: "goblin", name: "GOBLINS", divisor: 2, morale: 50, receptive: 20, movement: 9 },
    { chances: 1, monster: "ogre", name: "OGRES", divisor: 8, morale: 60, receptive: 0, movement: 9, surprise: { monsters: -1 } },
  ],
  attitudes: { haughty: 19, sly: 9, nice: 49, meek: -1, abusive: 29 },
  lairs: [{ text: "A DARK HOLE OPENS IN THE HILLSIDE. KOBOLD TRACKS LEAD IN.", area: "test-lair", x: 0, y: 1 }],
};

const EAST: WildRegion = {
  name: "EASTERN WILDS",
  fromX: 12,
  toX: 23,
  rows: [
    { chances: 3, monster: "orc", name: "ORCS", divisor: 2, morale: 60, receptive: 20, movement: 9 },
    { chances: 2, monster: "hobgoblin", name: "HOBGOBLINS", divisor: 3, morale: 60, receptive: 10, movement: 9 },
    { chances: 2, monster: "skeleton", name: "SKELETONS", divisor: 2, morale: 100, receptive: 0, movement: 12 },
  ],
  attitudes: { haughty: 19, sly: 19, nice: 4, meek: 4, abusive: 29 },
};

/** A place on the map asks before the party goes in, as the original's do. [DOS] `141`, `144` */
function place(text: string, enter: Step[]): Step[] {
  return [
    { do: "text", text, clear: true },
    {
      do: "menu",
      options: [
        { label: "ENTER", then: enter },
        { label: "LEAVE", then: [{ do: "text", text: "", clear: true }] },
      ],
    },
  ];
}

export function buildTestWilds(): OverlandData {
  return {
    id: "test-wilds",
    name: "TEST WILDS",
    rows: [
      "^^^^^&&&&&..++++++&&&&^^",
      "^^^&&&&....+++++++&&&&&^",
      "^^&&&......++~+++..&&&&&",
      "&&&.........~~+++...&&&&",
      "&&......++..~....+++..&&",
      '..""....++.~~....++++...',
      '..""........~.....+++...',
      "............~~..........",
      ".....==......~~.....==..",
      "...======.....~~~.======",
      "========================",
      "========================",
    ],
    start: { x: 5, y: 7 },
    regions: [WEST, EAST],
    encounterChance: 5,
    lairOneIn: 21,
    // The river cannot be forded south of the hills until the keep's bridge is found.
    barriers: [{ x: 11, y: 5, x2: 16, y2: 9, until: "bridge" }],
    marks: [
      { x: 5, y: 8, kind: "town" },
      { x: 19, y: 6, kind: "keep" },
      { x: 4, y: 2, kind: "camp" },
    ],
    // Out of doors a rest is looked in on every eight hours, one time in ten. [FAQ 6.13.2]
    rest: { quietMinutes: 0, interruptChance: 10, every: 480 },
    events: {
      scripts: {
        town: place("THE WALLS OF THE TEST GROUNDS RISE BY THE SHORE.", [{ do: "move", area: "test-grounds", x: 14, y: 0, facing: 3 }, { do: "text", text: "", clear: true }]),
        camp: [
          { do: "text", text: "HERDERS HAVE PITCHED THEIR TENTS HERE. THEY SPEAK OF A FORD THE OLD KEEP'S BUILDERS LEFT.", clear: true },
          { do: "set", flag: "bridge", to: 1 },
        ],
        keep: place("THE BROKEN TOWER OF AN OLD KEEP STANDS OVER THE PLAIN.", [
          { do: "text", text: "INSIDE THERE IS ONLY RUBBLE, AND A JOURNAL LEFT BY SOMEONE WHO CAME BEFORE YOU.", clear: true },
          { do: "journal", entry: 1 },
        ]),
      },
      squares: [
        { x: 5, y: 8, on: "enter", event: "town" },
        { x: 4, y: 2, on: "enter", event: "camp" },
        { x: 19, y: 6, on: "enter", event: "keep" },
      ],
    },
  };
}

/** A kobold lair: a cave with its guards and their hoard, there again each time it is entered. */
export function buildTestLair(): AreaData {
  const b = new AreaBuilder("test-lair", "KOBOLD LAIR", 4, 3).box(0, 0, 3, 2, STONE);
  return b.build({
    wallSet: "test",
    sky: C.Black,
    ground: C.DarkGrey,
    ceiling: C.Black,
    floor: C.DarkGrey,
    areaMapAllowed: true,
    start: { x: 0, y: 1, facing: E },
    lair: true,
    events: {
      scripts: {
        guards: [
          { do: "if", test: { flag: "test-lair.cleared" }, then: [{ do: "stop" }] },
          { do: "text", text: "KOBOLDS LEAP UP FROM THEIR FIRE!", clear: true },
          { do: "pause" },
          {
            do: "combat",
            monsters: [{ monster: "kobold", count: 4 }, { monster: "kobold-leader", count: 1 }],
            morale: 60,
            treasure: { coins: { silver: 60, gems: 1 }, items: ["short-bow"] },
            won: [{ do: "set", flag: "test-lair.cleared", to: 1 }],
          },
        ],
        out: [
          { do: "text", text: "DAYLIGHT SHOWS AT THE MOUTH OF THE CAVE.", clear: true },
          { do: "ask", prompt: "LEAVE:", yes: [{ do: "return" }, { do: "text", text: "", clear: true }], no: [{ do: "text", text: "", clear: true }] },
        ],
      },
      squares: [
        { x: 2, y: 1, on: "enter", event: "guards" },
        { x: 0, y: 0, on: "enter", event: "out" },
      ],
    },
  });
}
