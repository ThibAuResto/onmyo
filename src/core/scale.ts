/** A width and a height, in pixels. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/** The world's frame in world pixels (16:9, 20×11.25 tiles of 16 px), at a whole zoom. */
export const BASE: Size = { width: 320, height: 180 };

/**
 * The interface's reference frame in interface pixels: 1920×1080 at ×3.
 * Twice as fine as the world, so its 9 px font is half the size of a world tile.
 */
export const UI_REFERENCE: Size = { width: 640, height: 360 };

/** A rectangle on the canvas, in device pixels. */
export interface Rect extends Size {
  readonly x: number;
  readonly y: number;
}

/**
 * Largest whole-number zoom at which a base resolution fits a viewport.
 * Never below 1: on a tiny viewport the game overflows instead of blurring.
 */
export function integerZoom(
  viewportWidth: number,
  viewportHeight: number,
  baseWidth: number,
  baseHeight: number,
): number {
  if (baseWidth <= 0 || baseHeight <= 0) {
    throw new RangeError('Base resolution must be positive');
  }
  const fit = Math.min(viewportWidth / baseWidth, viewportHeight / baseHeight);
  return Math.max(1, Math.floor(fit));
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
export const TEXT_SIZES = ['normal', 'large'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export function isTextSize(value: unknown): value is TextSize {
  return TEXT_SIZES.some((size) => size === value);
}

/** Where the world and the interface sit on the canvas (ADR 0005). */
export interface ScreenLayout {
  /** Device pixels per world pixel: a whole number, so the pixel art stays sharp. */
  readonly worldZoom: number;
  /** Device pixels per interface pixel: a whole number too, so the pixel font stays sharp. */
  readonly uiZoom: number;
  /** The world's frame, centred on the canvas; the interface draws in it too. */
  readonly viewport: Rect;
  /** The interface's room in interface pixels: about its reference size, never under 2/3 of it. */
  readonly ui: Size;
}

/**
 * The world keeps its frame (`base`, at the largest whole zoom). The interface
 * gets the whole zoom nearest to fitting its reference size in that frame, so
 * it stays finer than the world on large screens.
 *
 * `large` takes the largest whole zoom that leaves every screen its room: the
 * narrowest interface they are all laid out and tested for (`narrowestUi`).
 * ×4 instead of ×3 in 1080p; on a canvas with no whole zoom left, no change.
 */
export function screenLayout(
  canvasWidth: number,
  canvasHeight: number,
  base: Size,
  uiReference: Size,
  textSize: TextSize = 'normal',
): ScreenLayout {
  const worldZoom = integerZoom(canvasWidth, canvasHeight, base.width, base.height);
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
  if (textSize === 'large') {
    const least = narrowestUi(base, uiReference);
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

/** False where the `large` text size changes nothing: no larger whole zoom fits this canvas. */
export function canEnlarge(canvas: Size, base: Size, uiReference: Size): boolean {
  const zoomAt = (size: TextSize): number =>
    screenLayout(canvas.width, canvas.height, base, uiReference, size).uiZoom;
  return zoomAt('large') > zoomAt('normal');
}

/**
 * The narrowest interface the game can get: every text must fit in it.
 * From a world zoom of ×2 (a 640×360 canvas and up); below that the game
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
  let narrowest = screenLayout(base.width * 2, base.height * 2, base, uiReference).ui;
  for (let zoom = 3; floorAt(zoom) < narrowest.width; zoom++) {
    const { ui } = screenLayout(base.width * zoom, base.height * zoom, base, uiReference);
    if (ui.width < narrowest.width) narrowest = ui;
  }
  return narrowest;
}
