import Phaser from 'phaser';
import {
  BASE,
  screenLayout,
  snapToArt,
  TILE,
  UI_REFERENCE,
  type ScreenLayout,
} from '../core/scale';
import { preferencesOf } from '../preferences/installPreferences';

export { BASE, snapToArt, TILE, UI_REFERENCE };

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
