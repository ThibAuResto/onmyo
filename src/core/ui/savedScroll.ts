import { KEY_PROMPT, OBJECTIVE_NOTE, SAVED_SCROLL as S, SIGN } from '../../../data/ui/washi';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

/** What is on the scroll by now: how long each line is, and how far above its place the seal is, or null before it. */
export interface ScrollWriting {
  readonly lines: readonly number[];
  readonly seal: number | null;
}

/** The game being written down, `ageMs` after the scroll came: line by line, then the seal falls on it. */
export function scrollAt(ageMs: number): ScrollWriting {
  const { startMs, lineMs, lines, sealMs, fallMs, fall } = S;
  const lengths = lines.map((length, i) => {
    const written = (ageMs - startMs - i * lineMs) / lineMs;
    return Math.round(length * Math.min(1, Math.max(0, written)));
  });
  const fallen = (ageMs - startMs - lines.length * lineMs - sealMs) / fallMs;
  return { lines: lengths, seal: fallen < 0 ? null : Math.round(fall * Math.max(0, 1 - fallen)) };
}

/** The scroll once written, as on a menu. */
export const WRITTEN: ScrollWriting = scrollAt(Infinity);

/** The scroll in the bottom right corner and, the first time, the paper that says what it is. */
export function savedScroll(
  ui: Size,
  textWidth: number | null,
): { readonly icon: UiRect; readonly panel: UiRect | null; readonly textX: number } {
  const { width, height, gap, roomy } = S;
  const { margin } = OBJECTIVE_NOTE;
  // On a narrow view the keys may reach the corner: over them.
  const under = ui.width < roomy ? KEY_PROMPT.bottom + KEY_PROMPT.height + gap : margin;
  const icon = {
    x: ui.width - margin - width,
    y: ui.height - under - height,
    width,
    height,
  };
  if (textWidth === null) return { icon, panel: null, textX: icon.x };
  const wide = Math.ceil(textWidth) + 2 * SIGN.padX;
  const high = SIGN.lineHeight + 2 * SIGN.padY;
  const panel = {
    x: icon.x - gap - wide,
    y: icon.y + Math.round((height - high) / 2),
    width: wide,
    height: high,
  };
  return { icon, panel, textX: panel.x + SIGN.padX };
}
