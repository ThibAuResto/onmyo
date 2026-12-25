import type Phaser from 'phaser';
import { EMBERS } from '../../data/embers';
import { hash } from '../core/art/noise';
import type { Direction } from '../core/movement/Walker';
import { toneOf } from './acts/mirage';

/** A pot of embers in someone's hands: it goes where they go, and shines whatever the hour. */
export class Embers {
  private readonly drawn: Phaser.GameObjects.Graphics;
  private flicker = -1;

  constructor(
    scene: Phaser.Scene,
    private readonly carrier: Phaser.GameObjects.Sprite,
  ) {
    this.drawn = scene.add.graphics();
    carrier.once('destroy', () => this.drawn.destroy());
  }

  update(now: number, facing: Direction): void {
    const { x, y, over } = EMBERS.held[facing];
    const { carrier, drawn } = this;
    drawn.setPosition(carrier.x + x, carrier.y + y).setDepth(carrier.depth + (over ? 0.5 : -0.5));
    const flicker = Math.floor(now / EMBERS.flickerMs);
    if (flicker === this.flicker) return;
    this.flicker = flicker;
    const { pot, coals, glow } = EMBERS;
    drawn.clear();
    const breath = hash(flicker, 1, 393) > 0.5 ? 1 : 0;
    for (const [radius, alpha] of glow.rings)
      drawn.fillStyle(toneOf(glow.tone), alpha).fillCircle(0, 0, radius + breath);
    const left = -pot.width / 2;
    drawn.fillStyle(toneOf(pot.dark)).fillRect(left - 1, -4, pot.width + 2, pot.height + 1);
    drawn.fillStyle(toneOf(pot.clay)).fillRect(left, -3, pot.width, pot.height - 1);
    drawn.fillStyle(toneOf(pot.lip)).fillRect(left, -3, pot.width, 1);
    for (let i = 0; i < pot.width - 2; i += 2) {
      const coal = coals[Math.floor(hash(i, flicker, 394) * coals.length)];
      if (coal !== undefined) drawn.fillStyle(toneOf(coal)).fillRect(left + 1 + i, -5, 2, 3);
    }
  }
}
