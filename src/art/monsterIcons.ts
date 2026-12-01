import { C } from "../gfx/palette";
import type { IconLook } from "./icons";

/**
 * How each kind of monster looks on the combat map. The figures are put
 * together from the same parts as the party's icons, with their own skin
 * colours, so they are drawn for this game like everything else.
 */
export interface MonsterIcon {
  look: IconLook;
  skin: number;
}

function icon(weapon: number, head: number, size: IconLook["size"], skin: number, body: number, trim: number): MonsterIcon {
  return {
    skin,
    look: {
      weapon,
      head,
      size,
      colours: { weapon: C.LightGrey, body, cap: trim, hair: C.Black, shield: trim, arm: skin, leg: body },
    },
  };
}

// Weapon and head numbers are positions in ICON_WEAPONS and ICON_HEADS.
const ICONS: Readonly<Record<string, MonsterIcon>> = {
  kobold: icon(10, 2, "small", C.Orange, C.Purple, C.Yellow),
  goblin: icon(2, 2, "small", C.LightGreen, C.Brown, C.Red),
  "kobold-archer": icon(15, 3, "small", C.Orange, C.Purple, C.Yellow),
  orc: icon(4, 4, "large", C.Green, C.Black, C.Grey),
  hobgoblin: icon(2, 4, "large", C.Orange, C.Red, C.Black),
  ogre: icon(6, 2, "large", C.Brown, C.Green, C.Black),
  skeleton: icon(1, 2, "large", C.White, C.LightGrey, C.LightGrey),
  zombie: icon(0, 2, "large", C.LightGreen, C.Grey, C.Grey),
  mage: icon(16, 5, "large", C.LightRed, C.Blue, C.Blue),
  cleric: icon(7, 3, "large", C.LightRed, C.White, C.Yellow),
};

const UNKNOWN = icon(0, 2, "large", C.Yellow, C.Red, C.Red);

export function monsterIcon(name: string): MonsterIcon {
  return ICONS[name] ?? UNKNOWN;
}
