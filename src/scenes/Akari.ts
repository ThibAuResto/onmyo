import type Phaser from 'phaser';
import { LIGHT } from '../../data/light';
import { drawStroke } from './storyArt';

/** Akari on the map (#45): its stroke by the player's shoulder, its glow on the ground. */
export class Akari {
  /** How lit it is, from 0 to 1. */
  shown: number;
  private readonly glow: Phaser.GameObjects.Graphics;
  private readonly stroke: Phaser.GameObjects.Graphics;
  private ms = 0;

  constructor(scene: Phaser.Scene, lit: boolean) {
    this.shown = lit ? 1 : 0;
    this.glow = scene.add.graphics().setDepth(0.4).setBlendMode('ADD');
    for (const { radius, alpha } of LIGHT.glow) {
      this.glow.fillStyle(LIGHT.color, alpha);
      // Rounds in rows of pixels, wider than high: they lie on the ground.
      for (let y = -radius; y < radius; y += 2) {
        const half = 2 * Math.round(Math.sqrt(radius ** 2 - (y + 1) ** 2) / 2);
        this.glow.fillRect(-half, y * 0.75, half * 2, 1.5);
      }
    }
    this.stroke = scene.add.graphics();
    drawStroke(this.stroke);
  }

  /** `ground`: what share of its glow the ground takes, less on the snow. */
  update(delta: number, lit: boolean, player: Phaser.GameObjects.Sprite, ground: number): void {
    this.ms += delta;
    const step = delta / LIGHT.ms;
    this.shown = lit ? Math.min(1, this.shown + step) : Math.max(0, this.shown - step);
    const seen = this.shown > 0;
    this.glow.setVisible(seen);
    this.stroke.setVisible(seen);
    if (!seen) return;
    this.glow
      .setPosition(player.x, player.y)
      .setScale(this.shown)
      .setAlpha(this.shown * ground);
    const { at, bob } = LIGHT;
    const y = at.y + Math.round(Math.sin((this.ms / bob.ms) * 2 * Math.PI) * bob.px);
    this.stroke
      .setPosition(player.x + at.x, player.y + y)
      .setAlpha(this.shown)
      .setDepth(player.depth + 0.6);
  }
}
