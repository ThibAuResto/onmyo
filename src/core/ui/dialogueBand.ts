import { DIALOGUE_BAND } from '../../../data/ui/washi';
import type { Size } from '../scale';

/** A rectangle in interface pixels. */
export interface UiRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Where each part of the dialogue's ofuda band sits, in interface pixels. */
export interface DialogueBandLayout {
  readonly band: UiRect;
  /** The accent column, with the moon at its top. */
  readonly column: UiRect;
  /** The speaker's paper tab, sticking out above the band. */
  readonly name: UiRect;
  /** The line's area: its top-left corner, width, and room in lines. */
  readonly text: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly maxLines: number;
    readonly lineHeight: number;
  };
  /** The breathing triangle's box, at rest. */
  readonly more: UiRect;
}

/**
 * The ofuda band across the bottom of an interface `ui` wide and high
 * (GAME_DESIGN.md §9.1), its name tab fitted to a name `nameWidth` px wide.
 */
export function dialogueBand(ui: Size, nameWidth: number): DialogueBandLayout {
  const { side, bottom, height, column, padLeft, padRight, padTop, text, name, more } =
    DIALOGUE_BAND;
  const band = {
    x: side,
    y: Math.round(ui.height - bottom - height),
    width: Math.round(ui.width - 2 * side),
    height,
  };
  return {
    band,
    column: { x: band.x, y: band.y, width: column, height },
    name: {
      x: band.x + column + name.left,
      y: band.y + name.overlap - name.height,
      width: Math.ceil(nameWidth) + 2 * name.padX,
      height: name.height,
    },
    text: {
      x: band.x + column + padLeft,
      y: band.y + padTop,
      width: band.width - column - padLeft - padRight,
      maxLines: text.maxLines,
      lineHeight: text.lineHeight,
    },
    more: {
      x: band.x + band.width - more.right - more.width,
      y: band.y + band.height - more.bottom - more.height,
      width: more.width,
      height: more.height,
    },
  };
}

/** How the « more » triangle looks at a moment: its opacity and how far it has sunk. */
export interface Breath {
  readonly alpha: number;
  /** Down from its rest, in whole interface pixels. */
  readonly sink: number;
}

/**
 * The « more » triangle `seconds` after the line became whole: once a period
 * it fades to `faint` and sinks `sink` px, then comes back. From the frame
 * clock alone, so it looks the same at 30, 60 or 120 fps.
 */
export function breath(seconds: number, period: number, faint: number, sink: number): Breath {
  const depth = (1 - Math.cos((2 * Math.PI * seconds) / period)) / 2;
  return { alpha: 1 - (1 - faint) * depth, sink: Math.round(sink * depth) };
}
