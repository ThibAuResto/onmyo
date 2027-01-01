import Phaser from 'phaser';
import {
  BASE,
  screenLayout,
  snapToArt,
  TILE,
  UI_REFERENCE,
  type ScreenLayout,
} from '../core/scale';
import type { UiRect } from '../core/ui/dialogueBand';
import { preferencesOf } from '../preferences/installPreferences';

export { BASE, snapToArt, TILE };

/** Where the world and the interface sit on this game's canvas. */
export function layoutOf(scene: Phaser.Scene): ScreenLayout {
  const { width, height } = scene.scale.gameSize;
  const { textSize } = preferencesOf(scene).values;
  return screenLayout(width, height, BASE, UI_REFERENCE, textSize);
}

/**
 * Runs `fit` now and on every canvas resize while the scene runs, a new
 * text size included (the settings refresh the scale).
 * Scenes place their cameras and their interface in it.
 */
export function onScreenResize(scene: Phaser.Scene, fit: (layout: ScreenLayout) => void): void {
  const refit = (): void => fit(layoutOf(scene));
  scene.scale.on(Phaser.Scale.Events.RESIZE, refit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, refit);
  });
  refit();
}

/** A camera on the world's frame, one world pixel to `worldZoom` device pixels. */
export function fitWorldCamera(camera: Phaser.Cameras.Scene2D.Camera, layout: ScreenLayout): void {
  const { x, y, width, height } = layout.viewport;
  camera.setViewport(x, y, width, height).setZoom(layout.worldZoom);
}

/**
 * A camera on the same frame for the interface: interface pixel (0, 0) at its
 * top-left corner, `layout.ui` pixels across, each `uiZoom` device pixels wide.
 */
export function fitUiCamera(camera: Phaser.Cameras.Scene2D.Camera, layout: ScreenLayout): void {
  const { x, y, width, height } = layout.viewport;
  camera.setViewport(x, y, width, height).setOrigin(0, 0).setZoom(layout.uiZoom).setScroll(0, 0);
}

/** A chosen row's cursor and edge stand a little out of their place. */
const READER_EDGE = { x: 5, y: 1 } as const;

/** A camera on one part of the interface, `view`, showing what lies `top` further down (#594). */
export function fitReader(
  camera: Phaser.Cameras.Scene2D.Camera,
  { viewport, uiZoom }: ScreenLayout,
  view: UiRect,
  top: number,
): void {
  const [x, y] = [view.x - READER_EDGE.x, view.y - READER_EDGE.y];
  const width = (view.width + 2 * READER_EDGE.x) * uiZoom;
  const height = (view.height + 2 * READER_EDGE.y) * uiZoom;
  camera
    .setViewport(viewport.x + x * uiZoom, viewport.y + y * uiZoom, width, height)
    .setOrigin(0, 0)
    .setZoom(uiZoom)
    // On a whole device pixel: the letters stay sharp.
    .setScroll(x, y + Math.round(top * uiZoom) / uiZoom);
}
