import { ISLAND_HELP, type IslandHelp } from '../../../data/keysHelp';
import { keysPageStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { wrapText } from '../text/textLayout';
import { bookLayout } from './book';
import type { UiRect } from './dialogueBand';

export interface KeysPageLayout {
  /** The caps on the left of each row, then what they do. */
  readonly island: readonly { readonly caps: UiRect; readonly label: UiRect }[];
  readonly note: UiRect;
  readonly fight: UiRect;
  /** Compact, the island and the fight share the page: what turns to the other, at its foot. */
  readonly other: UiRect | null;
}

/** Two dots, one per half. */
const OTHER = { width: 28, height: 12 } as const;

/** The keys' page of the notebook (#586), on an interface `ui` wide and high. */
export function keysPageLayout(ui: Size): KeysPageLayout {
  const { row, capWidth, note } = keysPageStyle(ui);
  const { left, right } = bookLayout(ui);
  const { x, y, width, height } = (left ?? right).body;
  const top = (i: number): number => y + i * row.height;
  return {
    island: ISLAND_HELP.map((_, i) => ({
      caps: { x, y: top(i), width: capWidth, height: row.height },
      label: { x: x + capWidth, y: top(i), width: width - capWidth, height: row.height },
    })),
    note: { x, y: top(ISLAND_HELP.length), width, height: note.height },
    fight: right.body,
    other:
      left === null ? { x: x + width - OTHER.width, y: y + height - OTHER.height, ...OTHER } : null,
  };
}

export interface FightLine {
  /** From the top of the room. */
  readonly y: number;
  readonly textX: number;
  readonly textY: number;
  readonly lines: readonly string[];
}

/** Each piece of advice under the one before: its name, then its text under it or beside it. */
export function fightLines(
  ui: Size,
  texts: readonly string[],
): { readonly lines: readonly FightLine[]; readonly height: number } {
  const { name, text, gap, beside } = keysPageStyle(ui).fight;
  const { width } = keysPageLayout(ui).fight;
  let y = 0;
  const lines = texts.map((words): FightLine => {
    const wrapped = wrapText(words, metricsOf(text.font), text.size, width - beside);
    const textY = beside === 0 ? y + name.height : y;
    const line = { y, textX: beside, textY, lines: wrapped };
    y = Math.max(y + name.height, textY + wrapped.length * text.height) + gap;
    return line;
  });
  return { lines, height: y - gap };
}

/** The keys of a row: on a touch screen, B runs on the island, where Escape opens the menu. */
export const keysOf = (
  { actions, alsoKeys = [] }: IslandHelp,
  touched: boolean,
): IslandHelp['actions'] => (touched ? actions : [...actions, ...alsoKeys]);
