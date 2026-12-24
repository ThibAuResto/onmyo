/**
 * Lights a zone may hold. Phaser lights at most `render.maxLights` per camera
 * (default 10) and the budget (GAME_DESIGN.md §10.3) caps them on screen.
 */
export const MAX_LIGHTS = 10;

/** A light placed on the map, in pixels. */
export interface Lantern {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /** 0xRRGGBB */
  readonly color: number;
  /** Brightness at full night; the day cycle scales it down by day. */
  readonly intensity: number;
}

export type LanternLook = Pick<Lantern, 'radius' | 'color' | 'intensity'>;
