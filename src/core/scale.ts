/** A width and a height, in pixels. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/** A tile of the world, and a frame of a character sheet, in world pixels (GAME_DESIGN.md §9.1). */
export const TILE = 32;

/** The world's frame in world pixels (16:9, 20×11.25 tiles), at a multiple of WORLD_ZOOM_STEP. */
export const BASE: Size = { width: 640, height: 360 };

/**
 * The world zooms by halves while its art is the old 16 px one drawn twice as
 * large (ADR 0010): at ×2.5, each of its real pixels still covers 5 device
 * pixels. Back to 1, whole zooms only, once the last asset is true 32 px art.
 */
export const WORLD_ZOOM_STEP = 0.5;

/**
 * A world coordinate moved to where a sprite may stand: on a whole device
 * pixel at every zoom, so on the grid of the art's real pixels.
 */
export function snapToArt(value: number): number {
  return Math.round(value * WORLD_ZOOM_STEP) / WORLD_ZOOM_STEP;
}

/**
 * The interface's reference frame in interface pixels: 1920×1080 at ×3.
 */
export const UI_REFERENCE: Size = { width: 640, height: 360 };

/** A rectangle on the canvas, in device pixels. */
export interface Rect extends Size {
  readonly x: number;
  readonly y: number;
}

/**
 * Largest multiple of `step` at which a base resolution fits a viewport.
 * Never below one step: on a tiny viewport the game overflows instead of blurring.
 */
export function steppedZoom(
  viewportWidth: number,
  viewportHeight: number,
  baseWidth: number,
  baseHeight: number,
  step = 1,
): number {
  if (baseWidth <= 0 || baseHeight <= 0) {
    throw new RangeError('Base resolution must be positive');
  }
  const fit = Math.min(viewportWidth / baseWidth, viewportHeight / baseHeight);
  return Math.max(step, Math.floor(fit / step) * step);
}

/**
 * The canvas in device pixels for a window measured in CSS pixels: on a 4K
 * screen at 150 % scaling, the browser says 2560 wide, the screen has 3840.
 */
export function canvasSize(cssWidth: number, cssHeight: number, pixelRatio: number): Size {
  return {
    width: Math.round(cssWidth * pixelRatio),
    height: Math.round(cssHeight * pixelRatio),
  };
}

/** How large the interface draws (#137): its texts, and the paper round them. */
export const TEXT_SIZES = ['normal', 'large', 'huge'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export function isTextSize(value: unknown): value is TextSize {
  return TEXT_SIZES.some((size) => size === value);
}

/**
 * The interface at the largest text size: half the reference one, so texts are
 * twice as large as in 1080p (XAG 101). The screens lay out compact for it.
 */
export const HUGE_UI: Size = { width: UI_REFERENCE.width / 2, height: UI_REFERENCE.height / 2 };

/** Where the world and the interface sit on the canvas (ADR 0005). */
export interface ScreenLayout {
  /** Device pixels per world pixel: a multiple of WORLD_ZOOM_STEP, so the pixel art stays sharp. */
  readonly worldZoom: number;
  /** Device pixels per interface pixel: a whole number too, so the pixel font stays sharp. */
  readonly uiZoom: number;
  /** The world's frame, centred on the canvas; the interface draws in it too. */
  readonly viewport: Rect;
  /** The interface's room in interface pixels: about its reference size, never under 2/3 of it. */
  readonly ui: Size;
}

/**
 * The world keeps its frame (`base`, at the largest zoom that fits). The interface
 * gets the whole zoom nearest to fitting its reference size in that frame, so
 * its size on screen does not depend on the world's.
 *
 * `large` takes the largest whole zoom that leaves every screen its room: the
 * narrowest interface they are all laid out and tested for (`narrowestUi`).
 * ×4 instead of ×3 in 1080p; on a canvas with no whole zoom left, no change.
 * `huge` takes the largest that leaves the compact screens theirs (`HUGE_UI`):
 * ×6 in 1080p, twice the normal size.
 */
export function screenLayout(
  canvasWidth: number,
  canvasHeight: number,
  base: Size,
  uiReference: Size,
  textSize: TextSize = 'normal',
): ScreenLayout {
  const worldZoom = steppedZoom(
    canvasWidth,
    canvasHeight,
    base.width,
    base.height,
    WORLD_ZOOM_STEP,
  );
  const width = base.width * worldZoom;
  const height = base.height * worldZoom;
  if (uiReference.width <= 0 || uiReference.height <= 0) {
    throw new RangeError('Interface reference must be positive');
  }
  // Nearest, not floor: a 960×540 frame gets ×2 (480×270 left, room enough
  // for the 316 px box) rather than ×1 and a font a third of a world pixel.
  const fit = Math.min(width / uiReference.width, height / uiReference.height);
  const normal = Math.max(1, Math.round(fit));
  let uiZoom = normal;
  if (textSize !== 'normal') {
    const least = textSize === 'huge' ? HUGE_UI : narrowestUi(base, uiReference);
    uiZoom = Math.max(normal, Math.floor(Math.min(width / least.width, height / least.height)));
  }
  return {
    worldZoom,
    uiZoom,
    viewport: {
      x: Math.floor((canvasWidth - width) / 2),
      y: Math.floor((canvasHeight - height) / 2),
      width,
      height,
    },
    ui: { width: width / uiZoom, height: height / uiZoom },
  };
}

/** The text sizes that differ on this canvas, smallest first: each at a larger zoom than the one before. */
export function textSizesFor(canvas: Size, base: Size, uiReference: Size): TextSize[] {
  let last = 0;
  return TEXT_SIZES.filter((size) => {
    const { uiZoom } = screenLayout(canvas.width, canvas.height, base, uiReference, size);
    if (uiZoom <= last) return false;
    last = uiZoom;
    return true;
  });
}

/** The size among `sizes` that shows as `chosen` does: itself, or the nearest one below. */
export function shownTextSize(sizes: readonly TextSize[], chosen: TextSize): TextSize {
  const rank = TEXT_SIZES.indexOf(chosen);
  return sizes.filter((size) => TEXT_SIZES.indexOf(size) <= rank).at(-1) ?? 'normal';
}

/**
 * The narrowest interface the game can get, but at the `huge` text size: every text must fit in it.
 * From a 640×360 canvas, two zoom steps, and up; below that the game
 * overflows anyway.
 *
 * At world zoom k the interface zoom is round(r·k), with r = base / reference
 * width, so the interface is base·k / round(r·k) ≥ reference / (1 + 0.5 / (r·k)) wide.
 * That floor only grows with k: once it reaches the narrowest width found,
 * no larger zoom can be narrower, and the search stops.
 */
export function narrowestUi(base: Size, uiReference: Size): Size {
  const ratio = base.width / uiReference.width;
  const floorAt = (zoom: number): number => uiReference.width / (1 + 0.5 / (ratio * zoom));
  const first = 2 * WORLD_ZOOM_STEP;
  let narrowest = screenLayout(base.width * first, base.height * first, base, uiReference).ui;
  for (
    let zoom = first + WORLD_ZOOM_STEP;
    floorAt(zoom) < narrowest.width;
    zoom += WORLD_ZOOM_STEP
  ) {
    const { ui } = screenLayout(base.width * zoom, base.height * zoom, base, uiReference);
    if (ui.width < narrowest.width) narrowest = ui;
  }
  return narrowest;
}
