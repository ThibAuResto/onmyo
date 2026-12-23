import { KEY_PROMPT } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

/** The widths of an item's two texts: the key's name, and what it does. */
export interface PromptWidths {
  readonly key: number;
  readonly label: number;
}

/** A prompt's paper, and in it each item's keycap and the left of its label. */
export interface KeyPromptLayout {
  readonly panel: UiRect;
  readonly items: readonly { readonly cap: UiRect; readonly labelX: number }[];
}

/** Where a prompt goes: over a point of the interface (someone's head), or low on the screen. */
export type PromptAnchor = { readonly x: number; readonly y: number } | 'bottom';

/** « [Enter] Talk », centred over `at` and kept whole inside an interface `ui` wide and high. */
export function keyPrompt(
  ui: Size,
  items: readonly PromptWidths[],
  at: PromptAnchor,
): KeyPromptLayout {
  const { height, padX, cap, capGap, itemGap, above, bottom, margin } = KEY_PROMPT;
  const capWidth = (item: PromptWidths): number => Math.ceil(item.key) + 2 * cap.padX;
  const itemWidth = (item: PromptWidths): number => capWidth(item) + capGap + Math.ceil(item.label);
  const width =
    2 * padX +
    items.reduce((sum, item) => sum + itemWidth(item), 0) +
    itemGap * Math.max(0, items.length - 1);
  const centre = at === 'bottom' ? { x: ui.width / 2, y: ui.height - bottom } : at;
  const gap = at === 'bottom' ? 0 : above;
  const clamp = (value: number, room: number): number =>
    Math.round(Math.max(margin, Math.min(value, room - margin)));
  const panel = {
    x: clamp(centre.x - width / 2, ui.width - width),
    y: clamp(centre.y - gap - height, ui.height - height),
    width,
    height,
  };
  let x = panel.x + padX;
  return {
    panel,
    items: items.map((item) => {
      const box = {
        x,
        y: panel.y + Math.round((height - cap.height) / 2),
        width: capWidth(item),
        height: cap.height,
      };
      const labelX = x + box.width + capGap;
      x += itemWidth(item) + itemGap;
      return { cap: box, labelX };
    }),
  };
}
