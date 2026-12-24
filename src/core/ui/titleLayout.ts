import { avatarStyle, isCompact, PANEL, titleStyle } from '../../../data/ui/washi';
import { NAME_LETTERS } from '../../../data/player';
import type { Size } from '../scale';
import { NAME_ACTIONS } from './avatar';
import type { UiRect } from './dialogueBand';

/** The lines of the character panel, from the top down. */
export const AVATAR_ROWS = ['name', 'look', 'outfit', 'begin'] as const;

/** The entries of the title screen, one above the other, in interface pixels; `wide` ones hold a slot's game. */
export function titleEntries(ui: Size, count: number, wide = false): UiRect[] {
  const { height, gap, bottom, ...entry } = titleStyle(ui).entry;
  const width = wide ? entry.wide : entry.width;
  const top = ui.height - bottom - count * height - (count - 1) * gap;
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round((ui.width - width) / 2),
    y: top + i * (height + gap),
    width,
    height,
  }));
}

/** The size at which the game's name keeps its margins, given its width at full size. */
export function nameSize(ui: Size, fullWidth: number): number {
  const { size, margin } = titleStyle(ui).name;
  const room = ui.width - 2 * margin;
  return fullWidth <= room ? size : Math.floor((size * room) / fullWidth);
}

/** Every part of the character panel, in interface pixels. */
export interface AvatarLayout {
  readonly panel: UiRect;
  readonly title: UiRect;
  readonly headerLine: UiRect;
  readonly footLine: UiRect;
  readonly foot: UiRect;
  readonly figure: UiRect;
  readonly rows: readonly UiRect[];
  /** The name as it is written, above the letters. Compact, they cover the figure: one or the other shows. */
  readonly written: UiRect;
  /** One box per letter, row by row, then one per action. */
  readonly letters: readonly (readonly UiRect[])[];
}

export function avatarLayout(ui: Size): AvatarLayout {
  const p = avatarStyle(ui);
  const height = p.headerHeight + p.bodyHeight + p.footHeight;
  const x = Math.round((ui.width - p.width) / 2);
  const y = Math.round((ui.height - height) / 2);
  const inner = { x: x + PANEL.border, width: p.width - 2 * PANEL.border };
  const body = y + p.headerHeight + p.padY;
  const left = x + p.padX + p.figure.width + p.columnGap;
  const width = x + p.width - p.padX - left;
  const columns = NAME_LETTERS[0].length;
  // Compact, the letters take the character's place too.
  const boardLeft = isCompact(ui) ? x + p.padX : left;
  const board = x + p.width - p.padX - boardLeft;
  const pitch = board / columns;
  const lettersY = body + p.written.height + p.row.gap;
  const actionWidth = board / NAME_ACTIONS.length;
  return {
    panel: { x, y, width: p.width, height },
    title: { x: x + p.padX, y, width: p.width - 2 * p.padX, height: p.headerHeight },
    headerLine: { ...inner, y: y + p.headerHeight - 1, height: 1 },
    footLine: { ...inner, y: y + height - p.footHeight, height: 1 },
    foot: {
      x: x + p.padX,
      y: y + height - p.footHeight,
      width: p.width - 2 * p.padX,
      height: p.footHeight,
    },
    figure: { x: x + p.padX, y: body, ...p.figure },
    rows: AVATAR_ROWS.map((_, i) => ({
      x: left,
      y: body + i * (p.row.height + p.row.gap),
      width,
      height: p.row.height,
    })),
    written: { x: boardLeft, y: body, width: board, height: p.written.height },
    letters: [
      ...NAME_LETTERS.map((row, i) =>
        [...row].map((_, j) => ({
          x: boardLeft + j * pitch,
          y: lettersY + i * p.letter.pitch,
          width: pitch - p.letter.gap,
          height: p.letter.pitch - p.letter.gap,
        })),
      ),
      NAME_ACTIONS.map((_, j) => ({
        x: boardLeft + j * actionWidth,
        y: lettersY + NAME_LETTERS.length * p.letter.pitch,
        width: actionWidth - p.letter.gap,
        height: p.letter.pitch - p.letter.gap,
      })),
    ],
  };
}
