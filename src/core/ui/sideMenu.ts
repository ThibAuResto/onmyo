import { NOTEBOOK_EDGE } from '../../../data/ui/notebookArt';
import { PANEL, sideMenuStyle, type SideMenuStyle, type WashiFont } from '../../../data/ui/washi';
import type { Size } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { wrapText } from '../text/textLayout';
import { PAGE_IDS, type PageId } from './book';
import type { UiRect } from './dialogueBand';

/** What the menu of the map leads to (#584); each one's label is the text `menu.<key>`. */
export type SideEntry = 'resume' | 'take' | 'export' | PageId | 'settings' | 'home';

/**
 * The entries, top to bottom. A game that is not being kept can be written to a
 * file (#172); one that another tab took, taken back (#162).
 */
export const sideEntries = (kept: boolean, taken: boolean): readonly SideEntry[] => [
  'resume',
  ...(taken ? (['take'] as const) : []),
  ...(kept ? [] : (['export'] as const)),
  ...PAGE_IDS,
  'settings',
  'home',
];

/** How many there are when all is well. */
const USUAL = sideEntries(true, false).length;

interface SideRow {
  readonly rect: UiRect;
  /** Its strip of colour, inside its border. */
  readonly tab: UiRect;
  readonly label: UiRect;
}

export interface SideMenuLayout {
  /** From top to bottom of the screen, on its right; the page is what the cover leaves of it. */
  readonly panel: UiRect;
  readonly page: UiRect;
  /** The top of the player, null where there is no room for them. */
  readonly bust: UiRect | null;
  readonly name: UiRect;
  /** The year and the brotherhood; null where the name's line says them too. */
  readonly detail: UiRect | null;
  readonly line: UiRect;
  /** Between the line and the entries: what the story asks. */
  readonly words: UiRect;
  readonly rows: readonly SideRow[];
}

/** The menu with `count` entries, on an interface `ui` wide and high. */
export function sideMenuLayout(ui: Size, count: number): SideMenuLayout {
  const { width, padX, head, wordsGap, row, bottom } = sideMenuStyle(ui);
  const panel = { x: ui.width - width, y: 0, width, height: ui.height };
  const cover = NOTEBOOK_EDGE.cover;
  const page = { ...panel, x: panel.x + cover, width: width - cover };
  const x = page.x + padX;
  const inner = page.width - 2 * padX;
  const bust = head.bust === 0 ? null : { x, y: head.top, width: head.bust, height: head.height };
  const textX = x + head.bust + head.gap;
  // Clear of the cross in the corner.
  const nameWidth = page.x + page.width - PANEL.seal.size - 2 - textX;
  const texts = head.name.height + (bust === null ? 0 : head.detail.height);
  const top = head.top + Math.round((head.height - texts) / 2);
  const name = { x: textX, y: top, width: nameWidth, height: head.name.height };
  const detail =
    bust === null
      ? null
      : {
          x: textX,
          y: top + head.name.height,
          width: x + inner - textX,
          height: head.detail.height,
        };
  const line = { x, y: head.top + head.height, width: inner, height: 1 };
  const height = count > USUAL ? row.least : row.height;
  const rowsTop = ui.height - bottom - count * height - (count - 1) * row.gap;
  const rows = Array.from({ length: count }, (_, i): SideRow => {
    const rect = { x, y: rowsTop + i * (height + row.gap), width: inner, height };
    const { border } = PANEL;
    const labelX = rect.x + border + row.tab + row.padX;
    return {
      rect,
      tab: {
        x: rect.x + border,
        y: rect.y + border,
        width: row.tab,
        height: rect.height - 2 * border,
      },
      label: { ...rect, x: labelX, width: rect.x + inner - row.padX - labelX },
    };
  });
  const wordsY = line.y + 1 + wordsGap;
  return {
    panel,
    page,
    bust,
    name,
    detail,
    line,
    words: { x, y: wordsY, width: inner, height: rowsTop - wordsGap - wordsY },
    rows,
  };
}

export interface SideWords {
  /** Said in the strong voice, line by line. */
  readonly first: readonly string[];
  /** Under it: nothing when it does not hold. */
  readonly then: readonly string[];
}

/**
 * What the menu and the story's page tell in `room`: the objective, then why, if there is room for
 * both. What is `said` (an answer, a game that is not being kept) comes first:
 * the objective follows it.
 */
export function sideWords(
  room: UiRect,
  { objective: strong, why }: Pick<SideMenuStyle, 'objective' | 'why'>,
  said: string | null,
  objective: string | null,
  reasons: string | null,
): SideWords {
  const wrap = (text: string | null, { font, size }: { font: WashiFont; size: number }) =>
    text === null ? [] : wrapText(text, metricsOf(font), size, room.width);
  const first = wrap(said ?? objective, strong);
  const then = wrap(said === null ? reasons : objective, why);
  const holds = first.length * strong.height + why.gap + then.length * why.height <= room.height;
  return { first, then: holds ? then : [] };
}
