/**
 * Logical key names used by the game: "up", "down", "left", "right", "enter",
 * "escape", "space", "backspace", "home", "end", "pageup", "pagedown", a
 * single upper-case character, or "ALT+" and a character for a key pressed
 * with Alt (the PC game's Alt-Q and Alt-M).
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
  if (e.ctrlKey || e.metaKey) return undefined;
  if (e.altKey) return e.key.length === 1 ? "ALT+" + e.key.toUpperCase() : undefined;
  const named = NAMED[e.key];
  if (named) return named;
  if (e.key.length === 1) return e.key.toUpperCase();
  return undefined;
}
