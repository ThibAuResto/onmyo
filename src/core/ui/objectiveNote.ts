import { OBJECTIVE_NOTE } from '../../../data/ui/washi';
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
