import type Phaser from 'phaser';
import { SAVED_SCROLL as S, WASHI_COLORS as C } from '../../data/ui/washi';
import type { Accent } from '../core/ui/accent';
import type { ScrollWriting } from '../core/ui/savedScroll';

/** A scroll between its two rods, with what is written on it by now: the sign of a saved game (#481). */
export function drawScroll(
  g: Phaser.GameObjects.Graphics,
  at: { readonly x: number; readonly y: number },
  { lines, seal }: ScrollWriting,
  accent: Accent,
): void {
  const { width, height, rod, sheet } = S;
  const fill = (color: number, x: number, y: number, w: number, h: number): void => {
    g.fillStyle(color, 1).fillRect(at.x + x, at.y + y, w, h);
  };
  // The sheet, darker where it goes round its rods.
  const inner = width - 2 * sheet.inset;
  fill(C.ink, sheet.inset, 1, inner, height - 2);
  fill(C.paper, sheet.inset + 1, rod, inner - 2, height - 2 * rod);
  fill(C.rail, sheet.inset + 1, rod, inner - 2, 1);
  fill(C.rail, sheet.inset + 1, height - rod - 1, inner - 2, 1);
  for (const y of [0, height - rod]) {
    fill(C.ink, 1, y, width - 2, rod);
    fill(C.ink, 0, y + 1, width, rod - 2);
    fill(accent.color, 1, y + 1, 2, rod - 2);
    fill(accent.color, width - 3, y + 1, 2, rod - 2);
    fill(C.white, 4, y + 1, width - 8, 1);
    fill(C.rail, 4, y + 2, width - 8, rod - 3);
  }
  lines.forEach((length, i) => {
    if (length > 0) fill(C.stone, sheet.textX, sheet.textY + i * sheet.lineGap, length, 1);
  });
  if (seal === null) return;
  const { x, y, size } = S.seal;
  fill(accent.color, x, y - seal, size, size);
  fill(C.paper, x + 2, y - seal + 1, size - 3, size - 3);
}
