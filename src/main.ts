import { Game } from "./core/game";
import { translateKey } from "./core/input";
import { CELL, SCREEN_H, SCREEN_W } from "./gfx/screen";
import { LocalStore, MemoryStore } from "./party/roster";
import { type FileAccess, Session } from "./party/session";
import { SaveStore } from "./save/saveGame";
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
/** Saved games live in the browser's local storage too; without it they last for the visit. */
function saveStore(): SaveStore {
  try {
    return new SaveStore(window.localStorage);
  } catch {
    return new SaveStore();
  }
}

/** Saved games as files: a download out, a file dialog in. */
const files: FileAccess = {
  download(name, text) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
  },
  pick() {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) resolve(undefined);
        else void file.text().then(resolve, () => resolve(undefined));
      };
      input.click();
    });
  },
};

game.push(new TitleState(game, new Session({ store: characterStore(), saves: saveStore(), files })));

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
