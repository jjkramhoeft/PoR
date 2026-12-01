import { Game } from "./core/game";
import { translateKey } from "./core/input";
import { CELL, SCREEN_H, SCREEN_W } from "./gfx/screen";
import { LocalStore, MemoryStore } from "./party/roster";
import { Session } from "./party/session";
import { TitleState } from "./states/title";

const canvas = document.getElementById("screen") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const game = new Game();

/** Saved characters live in the browser's local storage; without it they last for the visit. */
function characterStore(): LocalStore | MemoryStore {
  try {
    return new LocalStore(window.localStorage);
  } catch {
    return new MemoryStore();
  }
}
game.push(new TitleState(game, new Session({ store: characterStore() })));

/**
 * Scale the 320x200 canvas by the largest whole number that fits the window.
 * The whole number is counted in physical pixels, so every game pixel stays
 * the same size on displays with a fractional scale factor (125%, 150%).
 */
function fit(): void {
  const dpr = window.devicePixelRatio || 1;
  const scale = Math.max(
    1,
    Math.floor(Math.min((window.innerWidth * dpr) / SCREEN_W, (window.innerHeight * dpr) / SCREEN_H)),
  );
  canvas.style.width = `${(SCREEN_W * scale) / dpr}px`;
  canvas.style.height = `${(SCREEN_H * scale) / dpr}px`;
}
window.addEventListener("resize", fit);
fit();

window.addEventListener("keydown", (e) => {
  const key = translateKey(e);
  if (!key) return;
  e.preventDefault();
  game.key(key);
});

canvas.addEventListener("pointerdown", (e) => {
  const box = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX - box.left) / box.width) * SCREEN_W);
  const y = Math.floor(((e.clientY - box.top) / box.height) * SCREEN_H);
  if (x < 0 || y < 0 || x >= SCREEN_W || y >= SCREEN_H) return;
  game.pointer({ x, y, col: Math.floor(x / CELL), row: Math.floor(y / CELL) });
});

let last = performance.now();
function frame(now: number): void {
  game.update(now - last);
  last = now;
  game.draw();
  game.screen.present(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
