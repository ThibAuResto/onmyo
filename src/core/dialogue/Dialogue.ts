/** What a `confirm` did to the dialogue: on a choice, `end` means the answer under the cursor is picked. */
export type ConfirmResult = 'revealed' | 'next' | 'end';

/**
 * A conversation, line by line, with each line typed out over time.
 *
 * It holds text keys, never resolved strings: the scene looks the current key
 * up in the current language each time it draws, so a language switch shows
 * at once. Progress is a fraction of the line, so a switch mid-line keeps the
 * same share of the (differently long) new text.
 */
export class Dialogue {
  private index = 0;
  /** Share of the current line shown, from 0 to 1. */
  private progress = 0;
  private cursor = 0;
  /** A line too long for the band is read page by page (#137). */
  private page = 0;
  private pages = 1;

  constructor(
    private readonly lines: readonly string[],
    /** Typing speed, in characters per second. */
    private readonly charsPerSecond: number,
    /** How many answers follow the last line: 0 for none. */
    private readonly choices = 0,
  ) {
    if (lines.length === 0) throw new Error('A dialogue needs at least one line');
    if (!(charsPerSecond > 0)) throw new Error('Typing speed must be positive');
    if (!Number.isInteger(choices) || choices < 0) throw new Error('Choices must be a count');
  }

  /** The page of the current line on screen, from 0. */
  get pageIndex(): number {
    return this.page;
  }

  /**
   * How many pages the current line takes on this screen, in this language.
   * A change mid-line keeps about the same place in it.
   */
  setPages(count: number): void {
    if (!Number.isInteger(count) || count < 1) throw new Error('A line has at least one page');
    this.page = Math.min(count - 1, Math.floor((this.page * count) / this.pages));
    this.pages = count;
  }

  /** True while the answers are offered: the last line is whole and the dialogue has some. */
  get choosing(): boolean {
    const last = this.index === this.lines.length - 1 && this.page === this.pages - 1;
    return this.choices > 0 && last && this.complete;
  }

  /** Index of the answer under the cursor. */
  get choice(): number {
    return this.cursor;
  }

  /** Moves the cursor one answer up or down, round the list. Does nothing unless choosing. */
  move(direction: 'up' | 'down'): void {
    if (!this.choosing) return;
    const step = direction === 'down' ? 1 : -1;
    this.cursor = (this.cursor + step + this.choices) % this.choices;
  }

  /** Text key of the line on screen, or null once the dialogue has ended. */
  get lineKey(): string | null {
    return this.lines[this.index] ?? null;
  }

  get ended(): boolean {
    return this.index >= this.lines.length;
  }

  /** True once the whole current page is shown. */
  get complete(): boolean {
    return this.progress >= 1;
  }

  /** Types on; `length` is the current page's length in the current language. */
  update(seconds: number, length: number): void {
    if (this.ended) return;
    this.progress =
      length <= 0 ? 1 : Math.min(1, this.progress + (seconds * this.charsPerSecond) / length);
  }

  /** How many characters of a line `length` long are shown. */
  visibleChars(length: number): number {
    // The epsilon keeps float sums (0.25 + 1/6…) from dropping a character.
    return Math.min(length, Math.floor(this.progress * length + 1e-9));
  }

  /** Shows the whole page if it is still typing, else goes to the next page or line, or ends. */
  confirm(): ConfirmResult {
    if (this.ended) return 'end';
    if (!this.complete) {
      this.progress = 1;
      return 'revealed';
    }
    this.progress = 0;
    if (this.page < this.pages - 1) {
      this.page += 1;
      return 'next';
    }
    this.index += 1;
    this.page = 0;
    this.pages = 1;
    return this.ended ? 'end' : 'next';
  }
}
