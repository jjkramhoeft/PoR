import { drawCampPicture } from "../demo/art";
import { C } from "../gfx/palette";
import type { Rect, Screen } from "../gfx/screen";
import { iconColours, iconSprite } from "./icons";
import { monsterIcon } from "./monsterIcons";

/**
 * The pictures events show in the picture window, by name. They are
 * placeholders drawn in code until the game's own pictures are made;
 * `monster:` and a monster's icon name gives that monster, drawn large.
 */

function chest(screen: Screen, r: Rect): void {
  screen.fillRect(r.x, r.y, r.w, r.h, C.Black);
  screen.fillRect(r.x, r.y + 60, r.w, r.h - 60, C.DarkGrey);
  // The open lid, the box and what glitters in it.
  screen.fillRect(r.x + 22, r.y + 18, 44, 14, C.Brown);
  screen.strokeRect(r.x + 22, r.y + 18, 44, 14, C.Yellow);
  screen.fillRect(r.x + 20, r.y + 40, 48, 28, C.Brown);
  screen.strokeRect(r.x + 20, r.y + 40, 48, 28, C.Yellow);
  screen.fillRect(r.x + 24, r.y + 34, 40, 8, C.Yellow);
  for (let i = 0; i < 6; i++) screen.fillRect(r.x + 27 + i * 6, r.y + 32 + (i % 2) * 2, 3, 2, C.White);
  screen.fillRect(r.x + 42, r.y + 50, 4, 6, C.Yellow);
}

function notice(screen: Screen, r: Rect): void {
  screen.fillRect(r.x, r.y, r.w, r.h, C.Grey);
  screen.fillRect(r.x + 18, r.y + 14, 52, 60, C.White);
  for (let i = 0; i < 7; i++) screen.fillRect(r.x + 24, r.y + 22 + i * 7, 40 - (i % 3) * 8, 2, C.Black);
  screen.fillRect(r.x + 42, r.y + 10, 4, 4, C.Black);
}

function fountain(screen: Screen, r: Rect): void {
  screen.fillRect(r.x, r.y, r.w, 50, C.Cyan);
  screen.fillRect(r.x, r.y + 50, r.w, r.h - 50, C.Green);
  screen.fillRect(r.x + 18, r.y + 54, 52, 14, C.LightGrey);
  screen.fillRect(r.x + 22, r.y + 56, 44, 6, C.LightBlue);
  screen.fillRect(r.x + 41, r.y + 26, 6, 30, C.LightGrey);
  for (let i = 0; i < 5; i++) screen.fillRect(r.x + 32 + i * 6, r.y + 22 + Math.abs(2 - i) * 4, 2, 4, C.White);
}

/** A monster's combat figure, three times its size, on black. */
function monster(screen: Screen, r: Rect, name: string): void {
  screen.fillRect(r.x, r.y, r.w, r.h, C.Black);
  const icon = monsterIcon(name);
  const sprite = iconSprite(icon.look, "ready");
  const colours = iconColours(icon.look, icon.skin);
  const scale = 3;
  const x0 = r.x + Math.floor((r.w - sprite.w * scale) / 2);
  const y0 = r.y + Math.floor((r.h - sprite.h * scale) / 2);
  for (let y = 0; y < sprite.h; y++) {
    for (let x = 0; x < sprite.w; x++) {
      const index = sprite.pixels[y * sprite.w + x]!;
      if (index === sprite.transparent) continue;
      screen.fillRect(x0 + x * scale, y0 + y * scale, scale, scale, colours[index] ?? index);
    }
  }
}

const PICTURES: Readonly<Record<string, (screen: Screen, rect: Rect) => void>> = {
  camp: drawCampPicture,
  chest,
  notice,
  fountain,
};

/** Draw a named picture. Returns false if there is none by that name. */
export function drawPicture(screen: Screen, rect: Rect, name: string): boolean {
  if (name.startsWith("monster:")) {
    monster(screen, rect, name.slice("monster:".length));
    return true;
  }
  const draw = PICTURES[name];
  if (!draw) return false;
  draw(screen, rect);
  return true;
}
