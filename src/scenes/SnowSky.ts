import type Phaser from 'phaser';
import { ART_PALETTE as P } from '../../data/palette';
import { SNOWFLAKES } from '../../data/snow';
import { hexNumber } from '../core/art/pixels';
import { flakesAt } from '../core/world/snowfall';

const WHITE = hexNumber(P.snow[3]);

/** The first snow (#305), over everything in the zone. */
export class SnowSky {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private ms = 0;
  /** From 1 to 0 as it stops. */
  private left = 1;

  constructor(private readonly scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  }

  update(delta: number, falling: boolean): void {
    if (!falling) this.left = Math.max(0, this.left - delta / SNOWFLAKES.endMs);
    this.graphics.clear();
    if (this.left === 0) return;
    this.ms += delta;
    this.graphics.fillStyle(WHITE, SNOWFLAKES.alpha * this.left);
    for (const { x, y, size } of flakesAt(SNOWFLAKES, this.ms, this.scene.cameras.main.worldView))
      this.graphics.fillRect(x, y, size, size);
  }
}
