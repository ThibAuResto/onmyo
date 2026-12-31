import { PAGE_ARROW, PANEL } from '../../data/ui/washi';
import type Phaser from 'phaser';
import type { ScreenLayout } from '../core/scale';
import type { UiRect } from '../core/ui/dialogueBand';
import { boxAt, FINGER_SLACK, TAP_SLACK, type Point } from '../core/ui/tap';
import { mouseOf } from '../input/installMouse';
import { pointingOf } from '../input/pointing';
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

/** How far beside a box the player still means it, in interface pixels. */
export const slackOf = (scene: Phaser.Scene, { uiZoom }: ScreenLayout): number =>
  pointingOf(scene) === 'touch'
    ? Math.max(TAP_SLACK, (FINGER_SLACK * window.devicePixelRatio) / uiZoom)
    : TAP_SLACK;

/** Which of these boxes this frame's tap means, or null. */
export function tapOn(
  scene: Phaser.Scene,
  screen: ScreenLayout,
  boxes: readonly (UiRect | undefined)[],
): number | null {
  const tap = tapAt(scene, screen);
  return tap === null ? null : boxAt(boxes, tap, slackOf(scene, screen));
}

/** What the player means among the boxes of a menu. */
interface Aim {
  readonly at: number;
  /** A finger or a click takes it; the mouse only passing over it puts the cursor there. */
  readonly takes: boolean;
}

/** Which of these boxes this frame's tap takes, or the mouse has just come over (#534), or null. */
export function aimOn(
  scene: Phaser.Scene,
  screen: ScreenLayout,
  boxes: readonly (UiRect | undefined)[],
): Aim | null {
  const mouse = mouseOf(scene);
  const over = mouse.over === null ? null : boxAt(boxes, inUi(mouse.over, screen));
  if (over !== null) mouse.looks('pointer');
  const taken = tapOn(scene, screen, boxes);
  if (taken !== null) return { at: taken, takes: true };
  return over === null ? null : { at: over, takes: false };
}

/** The seal in the corner of a panel: the cross that closes it, for whoever points (#534, #539). */
export const crossBox = ({ x, y, width }: UiRect): UiRect => ({
  x: x + width - PANEL.seal.size,
  y,
  width: PANEL.seal.size,
  height: PANEL.seal.size,
});

/** What the seal of a panel that closes shows. */
export const closingSeal = (scene: Phaser.Scene): 'moon' | 'cross' =>
  pointingOf(scene) === 'keys' ? 'moon' : 'cross';

/** True when the cross of this panel is clicked, or touched. */
export const crossed = (scene: Phaser.Scene, screen: ScreenLayout, panel: UiRect): boolean =>
  pointingOf(scene) !== 'keys' && aimOn(scene, screen, [crossBox(panel)])?.takes === true;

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
