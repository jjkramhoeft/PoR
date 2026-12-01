/**
 * Logical key names used by the game: "up", "down", "left", "right", "enter",
 * "escape", "space", "backspace", "home", "end", "pageup", "pagedown", or a
 * single upper-case character.
 */
const NAMED: Readonly<Record<string, string>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Enter: "enter",
  Escape: "escape",
  " ": "space",
  Backspace: "backspace",
  Home: "home",
  End: "end",
  PageUp: "pageup",
  PageDown: "pagedown",
};

/** The fields of a KeyboardEvent that matter here. */
export interface KeyInfo {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}

/** Translate a browser key event. Returns undefined for keys the game ignores. */
export function translateKey(e: KeyInfo): string | undefined {
  if (e.ctrlKey || e.metaKey || e.altKey) return undefined;
  const named = NAMED[e.key];
  if (named) return named;
  if (e.key.length === 1) return e.key.toUpperCase();
  return undefined;
}
