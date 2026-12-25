import type Phaser from 'phaser';
import { STEAM } from '../../data/steam';
import { hexNumber } from '../core/art/pixels';
import type { TilePoint } from '../core/movement/Walker';
import { puffsAt } from '../core/world/steam';

/** The steam over the hot springs, in front of whoever stands by them. */
export class SteamSky {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private ms = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly springs: readonly TilePoint[],
    private readonly steaming: Parameters<typeof puffsAt>[0],
  ) {
    this.graphics = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER - 1);
  }

  /** What is drawn, for the night to fall on. */
  get drawn(): Phaser.GameObjects.Graphics {
    return this.graphics;
  }

  update(delta: number): void {
    this.ms += delta;
    this.graphics.clear();
    const view = this.scene.cameras.main.worldView;
    for (const { x, y, radius, alpha } of puffsAt(this.steaming, this.springs, this.ms, view))
      this.graphics
        .fillStyle(hexNumber(STEAM.tone), alpha)
        .fillEllipse(x, y, radius * 2.6, radius * 1.3);
  }
}
