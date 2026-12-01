/**
 * Break text into lines of at most `width` characters. Words move whole to
 * the next line; a word longer than a line is split. A newline in the input
 * always starts a new line, and an empty line is kept.
 */
export function wrapText(text: string, width: number): string[] {
  if (width < 1) throw new Error("wrapText: width must be at least 1");
  const out: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (let word of paragraph.split(/\s+/).filter((w) => w.length > 0)) {
      while (word.length > width) {
        if (line) {
          out.push(line);
          line = "";
        }
        out.push(word.slice(0, width));
        word = word.slice(width);
      }
      if (!line) line = word;
      else if (line.length + 1 + word.length <= width) line += " " + word;
      else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}

/** Split lines into pages of `perPage` lines. Always returns at least one page. */
export function paginate(lines: readonly string[], perPage: number): string[][] {
  if (perPage < 1) throw new Error("paginate: perPage must be at least 1");
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage));
  if (pages.length === 0) pages.push([]);
  return pages;
}

/**
 * A block of text shown one page at a time in a text window, the way the
 * game pauses after every screenful.
 */
export class TextPager {
  private pages: string[][] = [[]];
  private page = 0;

  constructor(
    readonly cols: number,
    readonly rows: number,
  ) {}

  set(text: string): void {
    this.pages = paginate(wrapText(text, this.cols), this.rows);
    this.page = 0;
  }

  get lines(): readonly string[] {
    return this.pages[this.page]!;
  }

  /** True while pages remain after the one on screen. */
  get hasMore(): boolean {
    return this.page < this.pages.length - 1;
  }

  /** Show the next page. Returns false if already on the last one. */
  next(): boolean {
    if (!this.hasMore) return false;
    this.page++;
    return true;
  }
}
