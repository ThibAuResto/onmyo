import { PANEL, settingsStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

/** The rows, top to bottom: each one's label is the text `settings.<key>`. */
export const SETTINGS_ROWS = ['language', 'textSize', 'music', 'frameRate', 'close'] as const;
export type SettingsRow = (typeof SETTINGS_ROWS)[number];

/** A row: its box, its label's, and for a setting, its value's between two arrows. */
export interface SettingsRowLayout {
  readonly rect: UiRect;
  readonly label: UiRect;
  /** The value's text box, clear of the arrows. */
  readonly value: UiRect;
  /** The arrows' boxes: the left one points left, the right one right. */
  readonly arrows: { readonly left: UiRect; readonly right: UiRect };
}

/** Every part of the settings panel, in interface pixels. */
export interface SettingsLayout {
  readonly panel: UiRect;
  readonly title: UiRect;
  readonly headerLine: UiRect;
  /** One per SETTINGS_ROWS, in order. */
  readonly rows: readonly SettingsRowLayout[];
}

/** The settings (GAME_DESIGN.md §9.1, « Réglages »), centred on an interface `ui` wide and high. */
export function settingsLayout(ui: Size): SettingsLayout {
  const { width, padX, header, bodyTop, bodyBottom, row, value } = settingsStyle(ui);
  const count = SETTINGS_ROWS.length;
  const height = header.height + bodyTop + count * row.height + (count - 1) * row.gap + bodyBottom;
  const panel = {
    x: Math.round((ui.width - width) / 2),
    y: Math.round((ui.height - height) / 2),
    width,
    height,
  };
  const left = panel.x + padX;
  const headerLine = {
    x: panel.x + PANEL.border,
    y: panel.y + header.height - 1,
    width: width - 2 * PANEL.border,
    height: 1,
  };
  const { arrow } = value;
  const rows = SETTINGS_ROWS.map((_, i): SettingsRowLayout => {
    const rect = {
      x: left,
      y: headerLine.y + 1 + bodyTop + i * (row.height + row.gap),
      width: width - 2 * padX,
      height: row.height,
    };
    const valueLeft = rect.x + rect.width - row.padX - value.width;
    const arrowAt = (x: number): UiRect => ({
      x,
      y: rect.y + (row.height - arrow.height) / 2,
      width: arrow.width,
      height: arrow.height,
    });
    const line = { y: rect.y + PANEL.border, height: row.height - 2 * PANEL.border };
    return {
      rect,
      label: { ...line, x: rect.x + row.padX, width: valueLeft - rect.x - 2 * row.padX },
      value: {
        ...line,
        x: valueLeft + 2 * arrow.width,
        width: value.width - 4 * arrow.width,
      },
      arrows: { left: arrowAt(valueLeft), right: arrowAt(valueLeft + value.width - arrow.width) },
    };
  });
  return {
    panel,
    title: {
      x: left,
      y: panel.y + Math.round((header.height - header.title.height) / 2),
      width: panel.x + width - PANEL.seal.size - header.title.sealGap - left,
      height: header.title.height,
    },
    headerLine,
    rows,
  };
}
