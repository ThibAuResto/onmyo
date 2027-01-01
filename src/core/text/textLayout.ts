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
  return (unitsOf(text, metrics) * size) / metrics.unitsPerEm;
}

/** The same in font units: whole numbers, that add up exactly. */
function unitsOf(text: string, metrics: FontMetrics): number {
  let units = 0;
  for (const char of text) units += metrics.advances[char] ?? metrics.unitsPerEm;
  return units;
}

/** French puts a space before these, but they never start a line. */
const CLOSING = ':;!?»';
/** …and a space after this one, which never ends a line. */
const OPENING = '«';

/** The words of a paragraph, each French punctuation mark glued to its word by its space. */
function wordsOf(paragraph: string): string[] {
  const words: string[] = [];
  for (const token of paragraph.split(' ')) {
    if (token === '') continue;
    const last = words.length - 1;
    const previous = words[last];
    if (
      previous !== undefined &&
      (CLOSING.includes(token.charAt(0)) || previous.endsWith(OPENING))
    ) {
      words[last] = `${previous} ${token}`;
    } else {
      words.push(token);
    }
  }
  return words;
}

/** A line of a laid out text, and its width in font units. */
interface Line {
  readonly text: string;
  readonly units: number;
}

function linesOf(text: string, metrics: FontMetrics, size: number, width: number): Line[] {
  const lines: Line[] = [];
  const space = unitsOf(' ', metrics);
  for (const paragraph of text.split('\n')) {
    let line = '';
    let units = 0;
    for (const word of wordsOf(paragraph)) {
      const added = unitsOf(word, metrics);
      const longer = units + space + added;
      if (line === '') {
        line = word;
        units = added;
      } else if ((longer * size) / metrics.unitsPerEm > width) {
        lines.push({ text: line, units });
        line = word;
        units = added;
      } else {
        line = `${line} ${word}`;
        units = longer;
      }
    }
    lines.push({ text: line, units });
  }
  return lines;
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
  return linesOf(text, metrics, size, width).map((line) => line.text);
}

/** Lays a text out in a box and says whether it fits. */
export function fitText(text: string, metrics: FontMetrics, size: number, box: TextBox): TextFit {
  const laid = linesOf(text, metrics, size, box.width);
  const units = laid.reduce((widest, line) => Math.max(widest, line.units), 0);
  const width = (units * size) / metrics.unitsPerEm;
  const fits = laid.length <= box.maxLines && width <= box.width;
  return { fits, lines: laid.map((line) => line.text), width };
}
