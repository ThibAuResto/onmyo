/**
 * The widths of a font's glyphs, read from the font file by `bun run fonts:subset`.
 * Text layout is computed from these, not from a canvas: the game and the tests
 * break lines the same way, and a test can prove that no text overflows.
 */
export interface FontMetrics {
  /** Font units per em: an advance of `unitsPerEm` is one font size wide. */
  readonly unitsPerEm: number;
  /** Advance width of each character the font has, in font units. */
  readonly advances: Readonly<Record<string, number>>;
}

/** A text area: how wide it is, in interface pixels, and how many lines it holds. */
export interface TextBox {
  readonly width: number;
  readonly maxLines: number;
}

/** A text laid out in a box. */
export interface TextFit {
  /** False when it needs more lines than the box holds, or a word is wider than the box. */
  readonly fits: boolean;
  readonly lines: readonly string[];
  /** Width of its widest line, in interface pixels. */
  readonly width: number;
}

/** Each character of `text` the font has no glyph for, once, in order. */
export function missingChars(text: string, metrics: FontMetrics): string[] {
  const missing = new Set<string>();
  for (const char of text) {
    if (metrics.advances[char] === undefined && char !== '\n') missing.add(char);
  }
  return [...missing];
}

/**
 * Width of one line of text at `size` px, in pixels. Kerning is left out: it
 * mostly brings letters closer, so the real line is at most this wide.
 * A character the font lacks counts as a full em: the game keeps running and
 * stays on the safe side; the font tests (`missingChars`) catch it.
 */
export function measureText(text: string, metrics: FontMetrics, size: number): number {
  let units = 0;
  for (const char of text) units += metrics.advances[char] ?? metrics.unitsPerEm;
  return (units * size) / metrics.unitsPerEm;
}

/** French puts a space before these, but they never start a line. */
const CLOSING = /^[:;!?»]/;
/** …and a space after this one, which never ends a line. */
const OPENING = /«$/;

/** The words of a paragraph, each French punctuation mark glued to its word by its space. */
function wordsOf(paragraph: string): string[] {
  const words: string[] = [];
  for (const token of paragraph.split(' ').filter((w) => w !== '')) {
    const last = words.length - 1;
    const previous = words[last];
    if (previous !== undefined && (CLOSING.test(token) || OPENING.test(previous))) {
      words[last] = `${previous} ${token}`;
    } else {
      words.push(token);
    }
  }
  return words;
}

/**
 * Breaks a text into lines no wider than `width`, between words only, keeping
 * its own line breaks. A word wider than the box stays alone on its line:
 * the text is never cut (GAME_DESIGN.md §9.1, « Rien ne déborde »).
 */
export function wrapText(
  text: string,
  metrics: FontMetrics,
  size: number,
  width: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of wordsOf(paragraph)) {
      const longer = line === '' ? word : `${line} ${word}`;
      if (line !== '' && measureText(longer, metrics, size) > width) {
        lines.push(line);
        line = word;
      } else {
        line = longer;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Lays a text out in a box and says whether it fits. */
export function fitText(text: string, metrics: FontMetrics, size: number, box: TextBox): TextFit {
  const lines = wrapText(text, metrics, size, box.width);
  const width = Math.max(0, ...lines.map((line) => measureText(line, metrics, size)));
  return { fits: lines.length <= box.maxLines && width <= box.width, lines, width };
}
