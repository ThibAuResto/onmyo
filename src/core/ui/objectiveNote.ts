import { OBJECTIVE_NOTE, PLACE_SIGN } from '../../../data/ui/washi';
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

/** The sign of the place, under an objective of `noteLines` lines: its paper, and where its text starts. */
export function placeSign(
  textWidth: number,
  noteLines: number,
): { readonly panel: UiRect; readonly textX: number; readonly lineY: number } {
  const { margin } = OBJECTIVE_NOTE;
  const { gap, padX, padY, lineHeight } = PLACE_SIGN;
  const above = objectiveNote(Array.from({ length: noteLines }, () => 0)).panel;
  const y = noteLines === 0 ? margin : above.y + above.height + gap;
  return {
    panel: {
      x: margin,
      y,
      width: Math.ceil(textWidth) + 2 * padX,
      height: lineHeight + 2 * padY,
    },
    textX: margin + padX,
    lineY: y + padY,
  };
}
