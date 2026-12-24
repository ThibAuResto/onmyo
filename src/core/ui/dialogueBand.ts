import {
  DIALOGUE_BAND,
  dialogueStyle,
  PANEL,
  type DialogueBandStyle,
} from '../../../data/ui/washi';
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
  /** The portrait's paper frame, and the image in it; null for a speaker without one. */
  readonly portrait: { readonly frame: UiRect; readonly image: UiRect } | null;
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
 * (GAME_DESIGN.md §9.1), its name tab fitted to a name `nameWidth` px wide,
 * right of a portrait `portraitSize` px square if the speaker has one.
 */
export function dialogueBand(
  ui: Size,
  nameWidth: number,
  portraitSize: number | null = null,
): DialogueBandLayout {
  const { side, bottom, height, column, padLeft, padRight, padTop, text, name, more } =
    dialogueStyle(ui);
  const band = {
    x: side,
    y: Math.round(ui.height - bottom - height),
    width: Math.round(ui.width - 2 * side),
    height,
  };
  const portrait = portraitSize === null ? null : portraitFrame(band, portraitSize);
  return {
    band,
    portrait,
    column: { x: band.x, y: band.y, width: column, height },
    name: {
      x:
        portrait === null
          ? band.x + column + name.left
          : portrait.frame.x + portrait.frame.width + DIALOGUE_BAND.portrait.gap,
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

/** A portrait `size` px square in its frame, whose foot shares the band's top border. */
function portraitFrame(band: UiRect, size: number): { frame: UiRect; image: UiRect } {
  const inset = PANEL.border + DIALOGUE_BAND.portrait.pad;
  const side = size + 2 * inset;
  const frame = { x: band.x, y: band.y + PANEL.border - side, width: side, height: side };
  return {
    frame,
    image: { x: frame.x + inset, y: frame.y + inset, width: size, height: size },
  };
}

/** Where the answers sit: their paper panel, and each row with its cursor. */
export interface ChoicePanelLayout {
  readonly panel: UiRect;
  readonly rows: readonly {
    /** Left of the answer's text, and the row's top. */
    readonly x: number;
    readonly y: number;
    /** Centre of the cursor diamond when this row is picked. */
    readonly cursorX: number;
    readonly cursorY: number;
  }[];
}

/**
 * The answers' panel over a dialogue band, sized to the widest answer
 * (`widths`, in interface pixels): flush with the band's right edge, and
 * above the name tab so the two never cover each other.
 */
export function choicePanel(
  style: DialogueBandStyle,
  band: DialogueBandLayout,
  widths: readonly number[],
): ChoicePanelLayout {
  const { rowHeight, padX, padY, cursor, cursorGap, gap } = style.choices;
  const width = Math.ceil(Math.max(0, ...widths)) + 2 * padX + cursor + cursorGap;
  const height = widths.length * rowHeight + 2 * padY;
  const panel = {
    x: band.band.x + band.band.width - width,
    y: band.name.y - gap - height,
    width,
    height,
  };
  const rows = widths.map((_, i) => {
    const y = panel.y + padY + i * rowHeight;
    return {
      x: panel.x + padX + cursor + cursorGap,
      y,
      cursorX: panel.x + padX + cursor / 2,
      cursorY: y + rowHeight / 2,
    };
  });
  return { panel, rows };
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
