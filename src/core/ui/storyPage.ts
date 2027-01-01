import { storyPageStyle, type WashiFont } from '../../../data/ui/washi';
import type { Size } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { wrapText } from '../text/textLayout';
import { bookLayout } from './book';
import type { UiRect } from './dialogueBand';

/** As many as the school has. */
export const SCHOOL_YEARS = 7;

export interface StoryPageLayout {
  /** The left page, null when compact: what is asked, then the years at its foot. */
  readonly left: {
    readonly now: UiRect;
    readonly head: UiRect;
    readonly years: readonly UiRect[];
  } | null;
  /** Which year is told, then the room for it. */
  readonly detail: UiRect;
  readonly told: UiRect;
  /** Compact: the year before, the year after, at the end of the line. */
  readonly arrows: { readonly before: UiRect; readonly after: UiRect } | null;
}

/** The story's page of the notebook (#586), on an interface `ui` wide and high. */
export function storyPageLayout(ui: Size): StoryPageLayout {
  const { years, detail } = storyPageStyle(ui);
  const { left, right } = bookLayout(ui);
  const { x, y, width, height } = right.body;
  const layout = {
    detail: { x, y, width, height: detail.height },
    told: { x, y: y + detail.height, width, height: height - detail.height },
  };
  if (left === null) {
    const side = detail.height;
    const before = { x: x + width - 2 * side, y, width: side, height: side };
    return { left: null, ...layout, arrows: { before, after: { ...before, x: x + width - side } } };
  }
  const { body } = left;
  const top = body.y + body.height - SCHOOL_YEARS * years.height;
  const head = { ...body, y: top - years.head.height, height: years.head.height };
  return {
    left: {
      now: { ...body, height: head.y - body.y },
      head,
      years: Array.from({ length: SCHOOL_YEARS }, (_, i) => ({
        ...body,
        y: top + i * years.height,
        height: years.height,
      })),
    },
    ...layout,
    arrows: null,
  };
}

/** A few lines of one text, and how far they start under the top of the room. */
export interface Block {
  readonly y: number;
  readonly lines: readonly string[];
}

/** Texts one under the other, `gap` apart; without a gap, they make one paragraph. */
export function stacked(
  texts: readonly string[],
  width: number,
  { font, size, height, gap }: { font: WashiFont; size: number; height: number; gap: number },
): { readonly blocks: readonly Block[]; readonly height: number } {
  let y = 0;
  const blocks = (gap === 0 ? [texts.join(' ')] : texts).map((text): Block => {
    const block = { y, lines: wrapText(text, metricsOf(font), size, width) };
    y += block.lines.length * height + gap;
    return block;
  });
  return { blocks, height: y - gap };
}
