import { NOTEBOOK, type HouseCover } from '../../../data/ui/notebookArt';
import { isCompact, notebooksStyle } from '../../../data/ui/washi';
import type { Cover } from '../../../data/ui/notebookArt';
import type { HouseId } from '../../../data/houses';
import { SLOTS, type SlotView } from '../save/Saves';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';
import { artZoom } from './titleLayout';

/** What can be done with a notebook (#582); each one's label is the text `notebooks.<key>`. */
export type NotebookAction = 'play' | 'begin' | 'undo' | 'export' | 'erase' | 'import' | 'back';

/** What the bar offers for the chosen notebook; `undoable`, it has just been emptied. */
export function notebookActions(
  view: SlotView | undefined,
  undoable: boolean,
): readonly NotebookAction[] {
  if (undoable) return ['undo', 'begin', 'import', 'back'];
  if (view === undefined) return ['back'];
  if (view.fault !== null) return ['export', 'erase', 'import', 'back'];
  if (view.save === null) return ['begin', 'import', 'back'];
  return ['play', 'export', 'erase', 'import', 'back'];
}

/** The cover of the game played: its brotherhood's, a plain one before the ceremony. */
export const houseCover = (house: HouseId | null): HouseCover => house ?? 'plain';

/** What a game's notebook is bound in: its brotherhood's cloth, a plain one before the ceremony. */
export function coverOf(view: SlotView<SlotGame> | undefined): Cover {
  if (view === undefined || (view.save === null && view.fault === null)) return 'blank';
  if (view.save === null) return 'damaged';
  return houseCover(view.save.house);
}
type SlotGame = NonNullable<SlotView['save']> & { readonly house: HouseId | null };

interface BookLayout {
  /** The whole picture, and what of it a pointer takes: the cover. */
  readonly art: UiRect;
  readonly cover: UiRect;
  /** Inside the frame of the portrait. */
  readonly card: UiRect;
  /** The slip of paper: a line each for the name, the year and the brotherhood, as many as there is room for. */
  readonly lines: readonly UiRect[];
}

export interface NotebooksLayout {
  /** Interface pixels a pixel of the pictures takes. */
  readonly zoom: number;
  readonly title: UiRect;
  readonly books: readonly BookLayout[];
  readonly message: UiRect;
  readonly bar: UiRect;
  /** No room on a book for more than a name: the message line says whose the chosen one is. */
  readonly tells: boolean;
}

/** « My notebooks », on an interface `ui` wide and high; the `chosen` one comes up a little. */
export function notebooksLayout(ui: Size, chosen: number): NotebooksLayout {
  const { title, book, name, line, house, message, bar } = notebooksStyle(ui);
  const zoom = artZoom(ui);
  const books = SLOTS.map((_, i): BookLayout => {
    const left = Math.round((book.x + i * book.pitch) * zoom);
    const top = Math.round((book.y - (i === chosen ? book.lift : 0)) * zoom);
    const part = (r: UiRect): UiRect => ({
      x: left + r.x * zoom,
      y: top + r.y * zoom,
      width: r.width * zoom,
      height: r.height * zoom,
    });
    const slip = part(NOTEBOOK.label);
    return {
      art: part({ x: 0, y: 0, width: NOTEBOOK.width, height: NOTEBOOK.height }),
      cover: part(NOTEBOOK.cover),
      card: part(NOTEBOOK.inside),
      lines: linesIn(slip, [name.height, line.height, house.height]),
    };
  });
  const barTop = ui.height - bar.bottom - bar.height;
  const coversEnd = (book.y + NOTEBOOK.cover.y + NOTEBOOK.cover.height + NOTEBOOK.edge) * zoom;
  return {
    zoom,
    title: { x: title.x, y: title.top, width: ui.width - 2 * title.x, height: title.height },
    books,
    message: {
      x: bar.x,
      y: Math.round((coversEnd + barTop - message.height) / 2),
      width: ui.width - 2 * bar.x,
      height: message.height,
    },
    bar: { x: bar.x, y: barTop, width: ui.width - 2 * bar.x, height: bar.height },
    tells: isCompact(ui),
  };
}

/** How far inside the slip of paper its texts stay, in interface pixels. */
const SLIP_PAD = { x: 5, y: 3 };

/** As many lines of these heights as fit one under the other, centred down the slip. */
function linesIn(slip: UiRect, heights: readonly number[]): UiRect[] {
  const fits: number[] = [];
  let total = 0;
  for (const height of heights) {
    if (total + height > slip.height - 2 * SLIP_PAD.y) break;
    fits.push(height);
    total += height;
  }
  let y = Math.round(slip.y + (slip.height - total) / 2);
  return fits.map((height) => {
    const box = {
      x: Math.round(slip.x) + SLIP_PAD.x,
      y,
      width: Math.floor(slip.width) - 2 * SLIP_PAD.x,
      height,
    };
    y += height;
    return box;
  });
}

/** The buttons of the bar, the room shared out round labels this wide. */
export function barButtons(ui: Size, labels: readonly number[]): UiRect[] {
  const { bar } = notebooksLayout(ui, 0);
  const { pad, gap } = notebooksStyle(ui).bar;
  const room = bar.width - 2 * pad - gap * (labels.length - 1);
  const spare = (room - labels.reduce((sum, width) => sum + width, 0)) / labels.length;
  let x = bar.x + pad;
  return labels.map((label) => {
    const width = Math.floor(label + spare);
    const box = { x: Math.round(x), y: bar.y + pad, width, height: bar.height - 2 * pad };
    x += label + spare + gap;
    return box;
  });
}
