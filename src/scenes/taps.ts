import { PAGE_ARROW } from '../../data/ui/washi';
import type Phaser from 'phaser';
import type { ScreenLayout } from '../core/scale';
import type { UiRect } from '../core/ui/dialogueBand';
import { boxAt, type Point } from '../core/ui/tap';
import { tapOf } from '../input/installTaps';

/** A point of the canvas, in interface pixels. */
export const inUi = ({ x, y }: Point, { viewport, uiZoom }: ScreenLayout): Point => ({
  x: (x - viewport.x) / uiZoom,
  y: (y - viewport.y) / uiZoom,
});

/** This frame's tap in interface pixels, or null. */
export function tapAt(scene: Phaser.Scene, screen: ScreenLayout): Point | null {
  const tap = tapOf(scene);
  return tap === null ? null : inUi(tap, screen);
}

/** Which of these boxes this frame's tap means, or null. */
export function tapOn(
  scene: Phaser.Scene,
  screen: ScreenLayout,
  boxes: readonly (UiRect | undefined)[],
): number | null {
  const tap = tapAt(scene, screen);
  return tap === null ? null : boxAt(boxes, tap);
}

/** Room for a finger round a page arrow (`drawPageArrow`, the same arguments). */
export function pageArrowBox(panel: UiRect, y: number, to: 'left' | 'right'): UiRect {
  const width = PAGE_ARROW.inset + 2 * PAGE_ARROW.width;
  return {
    x: to === 'left' ? panel.x : panel.x + panel.width - width,
    y: y - 2 * PAGE_ARROW.height,
    width,
    height: 4 * PAGE_ARROW.height,
  };
}
