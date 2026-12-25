import type Phaser from 'phaser';
import { WASHI_COLORS } from '../../data/ui/washi';

/** Over the head, in px, and how long a dot waits for the next, in ms. */
const UP = 58;
const DOT_MS = 260;

/** Three dots over someone's head, one after the other: they lose sight of the player. */
export class Fret {
  private readonly art: Phaser.GameObjects.Graphics;
  private ms = 0;

  constructor(scene: Phaser.Scene) {
    this.art = scene.add.graphics().setVisible(false);
  }

  update(delta: number, on: Phaser.GameObjects.Sprite | null): void {
    this.art.setVisible(on !== null);
    if (on === null) {
      this.ms = 0;
      return;
    }
    this.ms += delta;
    const { art } = this;
    // Over the mist: it is what one must not miss.
    art.setPosition(on.x, on.y - UP).setDepth(Number.MAX_VALUE);
    art.clear().fillStyle(WASHI_COLORS.ink).fillRect(-13, -7, 26, 14).fillRect(-2, 7, 4, 4);
    art.fillStyle(WASHI_COLORS.paper).fillRect(-12, -6, 24, 12).fillRect(-1, 6, 2, 3);
    const dots = 1 + (Math.floor(this.ms / DOT_MS) % 3);
    art.fillStyle(WASHI_COLORS.ink);
    for (let i = 0; i < dots; i++) art.fillRect(-9 + i * 7, -2, 4, 4);
  }
}
