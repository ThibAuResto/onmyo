import { TEAM_SIZE } from '../../../data/combat/creatures';
import { OPEN_NOTEBOOK } from '../../../data/ui/notebookArt';
import { isCompact, teamPageStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';
import { artZoom } from './titleLayout';

interface MemberRow {
  readonly rect: UiRect;
  readonly icon: { readonly x: number; readonly y: number; readonly size: number };
  readonly name: UiRect;
  /** The type's badge on the left, how they came after it. */
  readonly under: UiRect;
}

export interface TeamPageLayout {
  /** The open notebook, and how much its picture is scaled; or, compact, a sheet of paper. */
  readonly panel: UiRect;
  readonly book: number | null;
  /** The left page: null, compact. */
  readonly left: {
    readonly title: UiRect;
    readonly line: UiRect;
    readonly picture: UiRect;
    readonly name: UiRect;
    readonly how: UiRect;
    readonly can: UiRect;
  } | null;
  readonly attacks: readonly UiRect[];
  readonly title: UiRect;
  readonly line: UiRect;
  readonly rows: readonly MemberRow[];
}

/** The most attacks a creature has. */
export const MOST_ATTACKS = 2;

/** The team's page of the notebook (#584), on an interface `ui` wide and high. */
export function teamPageLayout(ui: Size): TeamPageLayout {
  const style = teamPageStyle(ui);
  const { pad, title, picture, name, how, can, attack, row } = style;
  const listed = (x: number, top: number, width: number): MemberRow[] =>
    Array.from({ length: TEAM_SIZE }, (_, i) => {
      const rect = { x, y: top + i * (row.height + row.gap), width, height: row.height };
      const texts = row.name.height + row.how.height;
      const y = rect.y + Math.round((row.height - texts) / 2);
      const text = { x: x + row.textX, width: width - row.textX - row.padX };
      return {
        rect,
        icon: {
          x: x + row.padX,
          y: rect.y + Math.round((row.height - row.icon) / 2),
          size: row.icon,
        },
        name: { ...text, y, height: row.name.height },
        under: { ...text, y: y + row.name.height, height: row.how.height },
      };
    });
  const headed = (x: number, y: number, width: number) => ({
    title: { x, y, width, height: title.height },
    line: { x, y: y + title.height, width, height: 1 },
  });

  if (isCompact(ui)) {
    const panel = { x: 4, y: 2, width: ui.width - 8, height: ui.height - 4 };
    const x = panel.x + pad.side;
    const width = panel.width - 2 * pad.side;
    const head = headed(x, panel.y + pad.top, width);
    const each = (width - (MOST_ATTACKS - 1) * attack.gap) / MOST_ATTACKS;
    return {
      panel,
      book: null,
      left: null,
      attacks: Array.from({ length: MOST_ATTACKS }, (_, i) => ({
        x: Math.round(x + i * (each + attack.gap)),
        y: panel.y + panel.height - pad.bottom - 2 - attack.height,
        width: Math.floor(each),
        height: attack.height,
      })),
      ...head,
      rows: listed(x, head.line.y + 3, width),
    };
  }

  const book = artZoom(ui);
  const { width: w, height: h, pages, page } = OPEN_NOTEBOOK;
  const panel = {
    x: Math.round((ui.width - w * book) / 2),
    y: Math.round((ui.height - h * book) / 2),
    width: w * book,
    height: h * book,
  };
  const top = Math.round(panel.y + pages.y * book) + pad.top;
  const width = Math.floor(page * book) - pad.side - pad.fold;
  const leftX = Math.round(panel.x + pages.x * book) + pad.side;
  const rightX = Math.round(panel.x + (pages.x + page) * book) + pad.fold;
  const left = headed(leftX, top, width);
  const shown = { x: leftX, y: left.line.y + picture.top, width, height: picture.height };
  const named = { x: leftX, y: shown.y + shown.height + 4, width, height: name.height };
  const came = { x: leftX, y: named.y + named.height, width, height: how.height };
  const below = { x: leftX, y: came.y + came.height, width, height: can.height };
  const right = headed(rightX, top, width);
  return {
    panel,
    book,
    left: { ...left, picture: shown, name: named, how: came, can: below },
    attacks: Array.from({ length: MOST_ATTACKS }, (_, i) => ({
      x: leftX,
      y: below.y + below.height + i * (attack.height + attack.gap),
      width,
      height: attack.height,
    })),
    ...right,
    rows: listed(rightX, right.line.y + picture.top, width),
  };
}
