import { isCompact, PANEL, teamStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

/** Where the cursor is: a side, and the creature's place on its whole list. */
export interface TeamCursor {
  readonly side: 'team' | 'garden';
  readonly row: number;
}

/** A line of a column: the creature drawn, its name, how it was captured. */
interface TeamRow {
  readonly rect: UiRect;
  /** A square: every creature is drawn to its side, whatever the size of its frame. */
  readonly icon: { readonly x: number; readonly y: number; readonly size: number };
  readonly name: UiRect;
  readonly how: UiRect;
}

/** Every part of the team panel, in interface pixels. */
export interface TeamLayout {
  readonly panel: UiRect;
  /** True when the team and the garden share one place: only one of them shows. */
  readonly paged: boolean;
  readonly title: UiRect;
  readonly headerLine: UiRect;
  readonly divider: UiRect;
  readonly footLine: UiRect;
  readonly heads: Readonly<Record<TeamCursor['side'], UiRect>>;
  readonly rows: Readonly<Record<TeamCursor['side'], readonly TeamRow[]>>;
  /** Level with a list's name, what turns it when it does not show whole (#539). */
  readonly turns: Readonly<Record<TeamCursor['side'], Readonly<Record<'up' | 'down', UiRect>>>>;
  /** How far down each list is: the bar at its right. */
  readonly bars: Readonly<Record<TeamCursor['side'], UiRect>>;
  readonly foot: UiRect;
}

/** The panel, centred on an interface `ui` wide and high. */
export function teamLayout(ui: Size): TeamLayout {
  const p = teamStyle(ui);
  const paged = isCompact(ui);
  const listHeight = p.gardenRows * p.row.height + (p.gardenRows - 1) * p.row.gap;
  const height = p.headerHeight + p.headHeight + listHeight + p.bodyBottom + p.footHeight;
  const panel = {
    x: Math.round((ui.width - p.width) / 2),
    y: Math.round((ui.height - height) / 2),
    width: p.width,
    height,
  };
  const inner = { x: panel.x + PANEL.border, width: p.width - 2 * PANEL.border };
  // Compact, both lists take the same place, one at a time.
  const column = paged ? p.width - 2 * p.padX : (p.width - 2 * p.padX - p.columnGap) / 2;
  const left = panel.x + p.padX;
  const lefts = { team: left, garden: paged ? left : left + column + p.columnGap };
  const headsY = panel.y + p.headerHeight;
  const rowsOf = (x: number, count: number): TeamRow[] =>
    Array.from({ length: count }, (_, i) => {
      const rect = {
        x,
        y: headsY + p.headHeight + i * (p.row.height + p.row.gap),
        width: column,
        height: p.row.height,
      };
      const textX = x + p.row.textX;
      const half = p.row.height / 2;
      const width = column - p.row.textX - p.row.padRight;
      return {
        rect,
        icon: {
          x: x + p.row.iconX,
          y: rect.y + (p.row.height - p.row.icon) / 2,
          size: p.row.icon,
        },
        name: { x: textX, y: rect.y + 3, width, height: half - 2 },
        how: { x: textX, y: rect.y + half, width, height: half - 3 },
      };
    });
  const footTop = panel.y + height - p.footHeight;
  const turn = (x: number, place: number): UiRect => ({
    x: x + column - place * p.turn.box,
    y: headsY,
    width: p.turn.box,
    height: p.headHeight,
  });
  const turns = (x: number) => ({ up: turn(x, 2), down: turn(x, 1) });
  const bar = (x: number, rows: number): UiRect => ({
    x: x + column + p.bar.gap,
    y: headsY + p.headHeight,
    width: p.bar.width,
    height: rows * (p.row.height + p.row.gap) - p.row.gap,
  });
  const head = (x: number): UiRect => ({ x, y: headsY, width: column, height: p.headHeight });
  return {
    panel,
    paged,
    title: {
      x: lefts.team,
      y: panel.y,
      width: p.width - 2 * p.padX - PANEL.seal.size,
      height: p.headerHeight,
    },
    headerLine: { ...inner, y: headsY - 1, height: 1 },
    divider: {
      x: Math.round(lefts.garden - p.columnGap / 2),
      y: headsY + 8,
      width: 1,
      height: p.headHeight + listHeight - 8,
    },
    footLine: { ...inner, y: footTop, height: 1 },
    heads: { team: head(lefts.team), garden: head(lefts.garden) },
    rows: { team: rowsOf(lefts.team, p.teamRows), garden: rowsOf(lefts.garden, p.gardenRows) },
    turns: { team: turns(lefts.team), garden: turns(lefts.garden) },
    bars: { team: bar(lefts.team, p.teamRows), garden: bar(lefts.garden, p.gardenRows) },
    foot: {
      x: lefts.team,
      y: footTop + 1,
      width: p.width - 2 * p.padX,
      height: p.footHeight - 1 - PANEL.border,
    },
  };
}

/** The cursor after a move: up and down go round a list, left and right change side. */
export function moveIn(
  cursor: TeamCursor,
  move: 'up' | 'down' | 'left' | 'right',
  counts: Readonly<Record<TeamCursor['side'], number>>,
): TeamCursor {
  if (move === 'up' || move === 'down') {
    const count = Math.max(1, counts[cursor.side]);
    return { ...cursor, row: (cursor.row + (move === 'down' ? 1 : -1) + count) % count };
  }
  const side = move === 'left' ? 'team' : 'garden';
  if (side === cursor.side || counts[side] === 0) return cursor;
  return { side, row: Math.min(cursor.row, counts[side] - 1) };
}

/** The part of a list's bar that stands for the `size` rows shown of `count`, from `top` on. */
export function thumbOf(bar: UiRect, top: number, size: number, count: number): UiRect {
  const height = Math.round((bar.height * size) / count);
  const y = bar.y + Math.round(((bar.height - height) * top) / Math.max(1, count - size));
  return { ...bar, y, height };
}

/** First creature shown of a list seen through `size` rows, so that `row` is in view. */
export function windowTop(top: number, row: number, size: number): number {
  return Math.max(Math.min(top, row), row - size + 1);
}
