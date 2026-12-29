import Phaser from 'phaser';
import { CROWD_SHEET, type CrowdDef } from '../../data/crowds';
import type { TilePoint } from '../core/movement/Walker';
import { marchAt, ranksOn, rankTiles } from '../core/world/crowd';
import type { TileArea } from '../core/world/zone';
import { CROWD } from '../story/files';

/** Above this far out of the view, nobody is drawn, in px. */
const MARGIN = CROWD_SHEET.size;

/**
 * Hundreds of creatures at once (ADR 0016): plain images cut out of a single
 * one, sorted with whoever walks among them, and shown only where the camera is.
 */
export class CrowdSight {
  readonly images: readonly Phaser.GameObjects.Image[];
  /** The tiles they stand on, for those who do not move. */
  readonly tiles: readonly TilePoint[];
  private readonly places: { x: number; y: number; frame: number }[] = [];
  private ms = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly def: CrowdDef,
    private readonly areas: readonly TileArea[],
    free: (x: number, y: number) => boolean,
  ) {
    this.tiles = def.mood === 'ranks' ? rankTiles(areas, free) : [];
    if (def.mood === 'ranks') this.places.push(...ranksOn(this.tiles, def.facing));
    else this.march();
    this.images = this.places.map(({ x, y, frame }) =>
      scene.add
        .image(x, y, CROWD, frame)
        .setOrigin(0.5, 1 - 16 / CROWD_SHEET.size)
        .setDepth(y),
    );
  }

  update(delta: number): void {
    this.ms += delta;
    const marches = this.def.mood !== 'ranks';
    if (marches) this.march();
    const { left, right, top, bottom } = this.scene.cameras.main.worldView;
    for (const [i, image] of this.images.entries()) {
      const place = this.places[i];
      if (place === undefined) continue;
      const { x, y, frame } = place;
      const seen =
        x > left - MARGIN && x < right + MARGIN && y > top - MARGIN && y < bottom + MARGIN;
      image.setVisible(seen);
      if (seen && marches) image.setPosition(x, y).setDepth(y).setFrame(frame);
    }
  }

  destroy(): void {
    for (const image of this.images) image.destroy();
  }

  private march(): void {
    const { mood, facing } = this.def;
    const [area] = this.areas;
    if (mood !== 'ranks' && area !== undefined)
      marchAt(area, mood.march, facing, this.ms, this.places);
  }
}
