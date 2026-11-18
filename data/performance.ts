/**
 * Frame rate limits, the first one by default (GAME_DESIGN.md §10.3); 0 = no
 * limit, the screen's own rate. A limit is a ceiling: 120 on a 60 Hz screen
 * gives 60. The `debugFps` action steps through them.
 */
export const FPS_LIMITS: readonly number[] = [120, 60, 30, 0];
