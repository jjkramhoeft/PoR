/**
 * The Adventurer's Journal. The original prints "read journal entry N" and
 * the player turns to the printed booklet; the remake shows the entry on
 * screen and keeps those already met in a journal that can be opened
 * again. [Decision] Which entries the game uses: [FAQ] journal-entries.md.
 *
 * The booklet's text is SSI's and is not in the repository; it is added
 * with the game's content. Until an entry's text is registered the game
 * names the entry as the original does.
 */

const entries = new Map<number, string>();
const tales = new Map<number, string>();

/** Add the text of journal entries (or tavern tales), by number. */
export function registerJournal(texts: Readonly<Record<number, string>>, tale = false): void {
  for (const [n, text] of Object.entries(texts)) (tale ? tales : entries).set(Number(n), text);
}

/** The text of an entry, if it is known. */
export function journalText(entry: number, tale = false): string | undefined {
  return (tale ? tales : entries).get(entry);
}

/** What the game says when it refers to an entry. */
export function journalReference(entry: number, tale = false): string {
  return tale ? `READ TAVERN TALE ${entry}` : `READ JOURNAL ENTRY ${entry}`;
}

/** The flag that records an entry as met. */
export function journalFlag(entry: number, tale = false): string {
  return `${tale ? "tale" : "journal"}.${entry}`;
}

/** The entries a party has met, from its flags, in order of number. */
export function journalSeen(flags: Readonly<Record<string, number>>): { entry: number; tale: boolean }[] {
  const out: { entry: number; tale: boolean }[] = [];
  for (const [flag, value] of Object.entries(flags)) {
    if (!value) continue;
    const match = /^(journal|tale)\.(\d+)$/.exec(flag);
    if (match) out.push({ entry: Number(match[2]), tale: match[1] === "tale" });
  }
  return out.sort((a, b) => Number(a.tale) - Number(b.tale) || a.entry - b.entry);
}
