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
  orc: icon(4, 4, "large", C.Green, C.Black, C.Grey),
};

const UNKNOWN = icon(0, 2, "large", C.Yellow, C.Red, C.Red);

export function monsterIcon(name: string): MonsterIcon {
  return ICONS[name] ?? UNKNOWN;
}
