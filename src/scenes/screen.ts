import Phaser from 'phaser';
import { screenLayout, type ScreenLayout, type Size } from '../core/scale';

/** The world's frame in world pixels (16:9, 20×11.25 tiles of 16 px), at a whole zoom. */
export const BASE: Size = { width: 320, height: 180 };

/**
 * The interface's reference frame in interface pixels: 1920×1080 at ×3.
 * Twice as fine as the world, so its 9 px font is half the size of a world tile.
 */
export const UI_REFERENCE: Size = { width: 640, height: 360 };

/** Where the world and the interface sit on this game's canvas. */
export function layoutOf(scene: Phaser.Scene): ScreenLayout {
  const { width, height } = scene.scale.gameSize;
  return screenLayout(width, height, BASE, UI_REFERENCE);
}

/**
 * Runs `fit` now and on every canvas resize while the scene runs.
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
