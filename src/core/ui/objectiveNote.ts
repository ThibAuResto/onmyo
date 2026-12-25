import { OBJECTIVE_NOTE, SIGN } from '../../../data/ui/washi';
import type { UiRect } from './dialogueBand';

/** The objective's paper, in the top left corner, and the top of each of its lines. */
export interface ObjectiveNoteLayout {
  readonly panel: UiRect;
  readonly textX: number;
  readonly lineYs: readonly number[];
}

/** A paper just wide and high enough for its wrapped lines, given their widths. */
export function objectiveNote(widths: readonly number[]): ObjectiveNoteLayout {
  const { margin, padX, padY, lineHeight } = OBJECTIVE_NOTE;
  return {
    panel: {
      x: margin,
      y: margin,
      width: Math.ceil(Math.max(0, ...widths)) + 2 * padX,
      height: widths.length * lineHeight + 2 * padY,
    },
    textX: margin + padX,
    lineYs: widths.map((_, i) => margin + padY + i * lineHeight),
  };
}

/** A sign under the objective: its paper, and where its text starts. */
export interface SignLayout {
  readonly panel: UiRect;
  readonly textX: number;
  readonly lineY: number;
}

/** The signs shown, one under the other from `top` down. */
export function signs(textWidths: readonly number[], top: number): SignLayout[] {
  const { gap, padX, padY, lineHeight } = SIGN;
  const { margin } = OBJECTIVE_NOTE;
  const height = lineHeight + 2 * padY;
  return textWidths.map((textWidth, i) => {
    const y = top + i * (height + gap);
    return {
      panel: { x: margin, y, width: Math.ceil(textWidth) + 2 * padX, height },
      textX: margin + padX,
      lineY: y + padY,
    };
  });
}

/** Where the signs start: under the objective's paper, or in its place without one. */
export function signsTop(note: UiRect | null): number {
  return note === null ? OBJECTIVE_NOTE.margin : note.y + note.height + SIGN.gap;
}
