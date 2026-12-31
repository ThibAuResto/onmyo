import { FRAGMENTS, FRAGMENTS_TABLE as T } from '../../../data/fragments';
import { isCompact, PANEL } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

/** The table of the five fragments, in interface pixels. */
export interface FragmentsLayout {
  /** Interface px to an art px. */
  readonly k: number;
  readonly slots: readonly UiRect[];
  readonly page: UiRect;
  /** The name of the one under the cursor, then what it says. */
  readonly name: UiRect;
  /** What the keys do. */
  readonly how: UiRect;
  /** Where the ones left lie, however many. */
  hand(count: number): readonly UiRect[];
}

export const wholeStyle = (ui: Size) => (isCompact(ui) ? T.wholeCompact : T.whole);

export function fragmentsLayout(ui: Size): FragmentsLayout {
  const compact = isCompact(ui);
  const k = T.scales.find(({ from }) => ui.width >= from)?.k ?? 1;
  const width = T.card.width * k;
  const height = T.card.height * k;
  const gapY = compact ? T.gap.y / 2 : T.gap.y;
  const row = (count: number, y: number, room = ui.width): UiRect[] => {
    const gap = T.gap.x * k;
    const wide = count * width + (count - 1) * gap;
    const left = Math.round(Math.min((ui.width - wide) / 2, room - wide));
    return Array.from({ length: count }, (_, i) => ({
      x: left + i * (width + gap),
      y,
      width,
      height,
    }));
  };
  const top = compact ? T.lift : T.top;
  const pageWidth = Math.min(T.page.maxWidth, ui.width - 2 * T.gap.y);
  const page = {
    x: Math.round((ui.width - pageWidth) / 2),
    y: top + height + gapY,
    width: pageWidth,
    height: compact ? T.page.compact : T.page.height,
  };
  const handTop = page.y + page.height + gapY + T.lift;
  const under = { x: page.x, width: page.width, height: T.text.lineHeight };
  const nameTop = handTop + height + gapY / 2;
  return {
    k,
    // Clear of the cross in the corner of the screen (#539).
    slots: row(FRAGMENTS.truth.length, top, ui.width - PANEL.seal.size - 2),
    page,
    name: { ...under, y: nameTop },
    how: { ...under, y: nameTop + T.text.lineHeight },
    hand: (count) => row(count, handTop),
  };
}
