import { C } from "../gfx/palette";
import type { ClassId } from "../rules/classes";
import { type Gender, RACES, type RaceId } from "../rules/races";
import { ICON_HEADS, ICON_WEAPONS, type IconLook } from "./icons";
import { PORTRAIT_HEADS, type PortraitLook } from "./portraits";

/**
 * Starting looks for a new character: a portrait and a combat icon that suit
 * its class, gender and race and differ from the rest of the party, so six
 * characters can be told apart before anyone opens an editor.
 */

export interface Looks {
  portrait: PortraitLook;
  icon: IconLook;
}

type Pairs = readonly (readonly [head: number, body: number])[];

/** Portrait candidates by first class and gender, best fit first: [head, body]. */
const PORTRAITS: Readonly<Record<ClassId, Readonly<Record<Gender, Pairs>>>> = {
  fighter: {
    male: [[7, 10], [1, 11], [0, 8], [11, 9], [5, 10], [12, 8]],
    female: [[13, 8], [2, 10], [10, 9], [4, 11], [6, 10]],
  },
  cleric: {
    male: [[3, 3], [12, 9], [1, 8], [5, 3], [0, 3]],
    female: [[8, 3], [6, 9], [2, 8], [13, 3], [10, 3]],
  },
  "magic-user": {
    male: [[3, 0], [12, 1], [9, 2], [0, 1], [5, 0]],
    female: [[6, 0], [8, 1], [4, 2], [10, 0], [2, 1]],
  },
  thief: {
    male: [[9, 6], [5, 7], [0, 4], [1, 5], [12, 6]],
    female: [[10, 6], [4, 4], [2, 7], [9, 5], [6, 4]],
  },
};

/** Bearded heads, tried first for a male dwarf. */
const DWARF_HEADS = [11, 1, 3];

const WEAPON_OF: Readonly<Record<ClassId, string>> = {
  fighter: "SWORD AND SHIELD",
  cleric: "MACE AND SHIELD",
  "magic-user": "STAFF",
  thief: "DAGGER",
};

const ICON_HEAD_OF: Readonly<Record<ClassId, Readonly<Record<Gender, string>>>> = {
  fighter: { male: "HELMET", female: "HELMET" },
  cleric: { male: "CAP", female: "LONG HAIR" },
  "magic-user": { male: "HAT", female: "LONG HAIR" },
  thief: { male: "HOOD", female: "HOOD" },
};

/** Body colours handed out in turn, so no two party members start alike. */
const BODY_COLOURS = [C.Blue, C.Red, C.Green, C.Purple, C.Cyan, C.Orange, C.White, C.LightBlue];
const HAIR_COLOURS = [C.Yellow, C.Brown, C.Black, C.Orange, C.White, C.LightGrey];

function indexOfName(list: readonly { name: string }[], name: string): number {
  return Math.max(0, list.findIndex((x) => x.name === name));
}

/** Looks for a new character that avoid the heads and body colours `taken` by others. */
export function defaultLooks(race: RaceId, gender: Gender, classes: readonly ClassId[], taken: readonly Looks[] = []): Looks {
  const first = classes[0] ?? "fighter";
  let candidates: Pairs = PORTRAITS[first][gender];
  if (race === "dwarf" && gender === "male") {
    const body = candidates[0]![1];
    candidates = [...DWARF_HEADS.map((head) => [head, body] as const), ...candidates];
  }
  const usedHeads = new Set(taken.map((t) => t.portrait.head));
  let portrait = candidates.find(([head]) => !usedHeads.has(head));
  if (!portrait) {
    const free = PORTRAIT_HEADS.findIndex((_h, i) => !usedHeads.has(i));
    portrait = [free >= 0 ? free : candidates[0]![0], candidates[0]![1]];
  }

  const usedBodies = new Set(taken.map((t) => t.icon.colours.body));
  const body = BODY_COLOURS.find((c) => !usedBodies.has(c)) ?? BODY_COLOURS[taken.length % BODY_COLOURS.length]!;
  const hair = HAIR_COLOURS[taken.length % HAIR_COLOURS.length]!;
  const robed = first === "magic-user" || first === "thief";
  return {
    portrait: { head: portrait[0], body: portrait[1] },
    icon: {
      weapon: indexOfName(ICON_WEAPONS, WEAPON_OF[first]),
      head: indexOfName(ICON_HEADS, ICON_HEAD_OF[first][gender]),
      size: RACES[race].small ? "small" : "large",
      colours: {
        weapon: first === "magic-user" ? C.Yellow : C.LightGrey,
        body,
        cap: robed ? body : C.LightGrey,
        hair,
        shield: body === C.White ? C.Yellow : C.White,
        arm: robed ? body : C.LightGrey,
        leg: robed ? body : C.Brown,
      },
    },
  };
}
