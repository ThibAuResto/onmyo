import { OPEN_NOTEBOOK } from '../../../data/ui/notebookArt';
import { bookStyle, isCompact } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';
import { artZoom } from './titleLayout';

/** The pages of the open notebook (#586), in order; each one's name is the text `menu.<id>`. */
export const PAGE_IDS = ['team', 'story', 'keys'] as const;
export type PageId = (typeof PAGE_IDS)[number];

/** The page before or after, round and round. */
export const turned = (from: PageId, by: 1 | -1): PageId =>
  PAGE_IDS[(PAGE_IDS.indexOf(from) + by + PAGE_IDS.length) % PAGE_IDS.length] ?? from;

export interface BookPage {
  /** Its title, and the line under it. Compact, the tabs stand there. */
  readonly title: UiRect;
  readonly line: UiRect;
  readonly body: UiRect;
}

export interface BookLayout {
  /** The open notebook, and how much its picture is scaled; or, compact, a sheet of paper. */
  readonly panel: UiRect;
  readonly zoom: number | null;
  /** Null, compact: a single page. */
  readonly left: BookPage | null;
  readonly right: BookPage;
  /** One per page. */
  readonly tabs: readonly UiRect[];
}

/** The open notebook on an interface `ui` wide and high. */
export function bookLayout(ui: Size): BookLayout {
  const { pad, title, tab } = bookStyle(ui);
  const page = (x: number, y: number, width: number, bottom: number): BookPage => {
    const line = { x, y: y + title.height, width, height: 1 };
    const top = line.y + 1 + pad.body;
    return {
      title: { x, y, width, height: title.height },
      line,
      body: { x, y: top, width, height: bottom - pad.bottom - top },
    };
  };

  if (isCompact(ui)) {
    const panel = { x: 4, y: 2, width: ui.width - 8, height: ui.height - 4 };
    const x = panel.x + pad.side;
    return {
      panel,
      zoom: null,
      left: null,
      right: page(x, panel.y + pad.top, panel.width - 2 * pad.side, panel.y + panel.height - 1),
      tabs: PAGE_IDS.map((_, i) => ({
        x: x + i * (tab.width + tab.gap),
        y: panel.y + tab.top,
        width: tab.width,
        height: tab.height,
      })),
    };
  }

  const zoom = artZoom(ui);
  const { width: w, height: h, pages, page: wide } = OPEN_NOTEBOOK;
  const panel = {
    x: Math.round((ui.width - w * zoom - tab.width) / 2),
    y: Math.round((ui.height - h * zoom) / 2),
    width: Math.round(w * zoom),
    height: Math.round(h * zoom),
  };
  const top = Math.round(panel.y + pages.y * zoom);
  const bottom = Math.floor(top + pages.height * zoom);
  const width = Math.floor(wide * zoom) - pad.side - pad.fold;
  const first = Math.round(panel.x + pages.x * zoom);
  return {
    panel,
    zoom,
    left: page(first + pad.side, top + pad.top, width, bottom),
    right: page(first + Math.round(wide * zoom) + pad.fold, top + pad.top, width, bottom),
    tabs: PAGE_IDS.map((_, i) => ({
      x: panel.x + panel.width - 1,
      y: panel.y + tab.top + i * (tab.height + tab.gap),
      width: tab.width,
      height: tab.height,
    })),
  };
}
