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

/** A room with a counter across it, and on the wall behind it whatever the place deals in. */
function room(wall: number, draw: (screen: Screen, r: Rect) => void): (screen: Screen, r: Rect) => void {
  return (screen, r) => {
    screen.fillRect(r.x, r.y, r.w, 56, wall);
    screen.fillRect(r.x, r.y + 56, r.w, r.h - 56, C.DarkGrey);
    screen.fillRect(r.x + 6, r.y + 50, r.w - 12, 12, C.Brown);
    screen.fillRect(r.x + 6, r.y + 50, r.w - 12, 2, C.Orange);
    draw(screen, r);
  };
}

const shop = room(C.Grey, (screen, r) => {
  // A sword, a shield and an axe on the wall.
  screen.fillRect(r.x + 18, r.y + 12, 2, 28, C.White);
  screen.fillRect(r.x + 14, r.y + 34, 10, 2, C.Yellow);
  screen.fillRect(r.x + 36, r.y + 14, 16, 20, C.Red);
  screen.strokeRect(r.x + 36, r.y + 14, 16, 20, C.Yellow);
  screen.fillRect(r.x + 66, r.y + 12, 2, 28, C.Brown);
  screen.fillRect(r.x + 60, r.y + 12, 8, 8, C.LightGrey);
});

const temple = room(C.Blue, (screen, r) => {
  // An altar with two candles under a window.
  screen.fillRect(r.x + 36, r.y + 8, 16, 22, C.Yellow);
  screen.fillRect(r.x + 43, r.y + 8, 2, 22, C.Blue);
  screen.fillRect(r.x + 36, r.y + 18, 16, 2, C.Blue);
  for (const dx of [20, 64]) {
    screen.fillRect(r.x + dx, r.y + 36, 3, 14, C.White);
    screen.fillRect(r.x + dx, r.y + 32, 3, 4, C.Yellow);
  }
});

const hall = room(C.Brown, (screen, r) => {
  // A practice dummy and a rack of staves.
  screen.fillRect(r.x + 40, r.y + 14, 8, 8, C.Yellow);
  screen.fillRect(r.x + 36, r.y + 22, 16, 20, C.Orange);
  screen.fillRect(r.x + 28, r.y + 26, 32, 3, C.Orange);
  for (let i = 0; i < 4; i++) screen.fillRect(r.x + 10 + i * 4, r.y + 10, 2, 38, C.LightGrey);
});

const tavern = room(C.Orange, (screen, r) => {
  // Barrels behind the counter and mugs on it.
  for (const dx of [12, 36, 60]) {
    screen.fillRect(r.x + dx, r.y + 22, 18, 26, C.Brown);
    screen.fillRect(r.x + dx, r.y + 28, 18, 2, C.Black);
    screen.fillRect(r.x + dx, r.y + 40, 18, 2, C.Black);
  }
  for (const dx of [24, 52]) screen.fillRect(r.x + dx, r.y + 44, 6, 6, C.White);
});

const clerk = room(C.LightGrey, (screen, r) => {
  // Shelves of ledgers and a scroll on the desk.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 9; i++) screen.fillRect(r.x + 10 + i * 8, r.y + 8 + row * 13, 6, 10, [C.Red, C.Blue, C.Green][(i + row) % 3]!);
  }
  screen.fillRect(r.x + 34, r.y + 46, 20, 4, C.White);
});

const PICTURES: Readonly<Record<string, (screen: Screen, rect: Rect) => void>> = {
  camp: drawCampPicture,
  shop,
  temple,
  hall,
  tavern,
  inn: tavern,
  clerk,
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
