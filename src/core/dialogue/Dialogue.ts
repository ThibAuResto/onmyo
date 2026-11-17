/** What a `confirm` did to the dialogue. */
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

  constructor(
    private readonly lines: readonly string[],
    /** Typing speed, in characters per second. */
    private readonly charsPerSecond: number,
  ) {
    if (lines.length === 0) throw new Error('A dialogue needs at least one line');
    if (!(charsPerSecond > 0)) throw new Error('Typing speed must be positive');
  }

  /** Text key of the line on screen, or null once the dialogue has ended. */
  get lineKey(): string | null {
    return this.lines[this.index] ?? null;
  }

  get ended(): boolean {
    return this.index >= this.lines.length;
  }

  /** True once the whole current line is shown. */
  get complete(): boolean {
    return this.progress >= 1;
  }

  /** Types on; `length` is the current line's length in the current language. */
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

  /** Shows the whole line if it is still typing, else goes to the next line, or ends. */
  confirm(): ConfirmResult {
    if (this.ended) return 'end';
    if (!this.complete) {
      this.progress = 1;
      return 'revealed';
    }
    this.index += 1;
    this.progress = 0;
    return this.ended ? 'end' : 'next';
  }
}
