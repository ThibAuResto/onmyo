/**
 * The sheet of a guardian's last evening (src/core/art/fighters.ts): asleep on the
 * first row, whichever way one comes to him, then how he goes, drawing by drawing.
 */
export const LAST_STAGES = 4;

/** The frame of a stage, the first being 1: it follows the four of the first row. */
export const stageFrame = (stage: number): number => 3 + stage;
