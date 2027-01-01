import Phaser from 'phaser';
import { CROWD_SHEET, PARTS, type CrowdDef, type CrowdKind } from '../../data/crowds';
import type { Direction, TilePoint } from '../core/movement/Walker';
import { hash } from '../core/art/noise';
import { apartOn, asideFor, facingFrame, marchAt, ranksOn, rankTiles } from '../core/world/crowd';
import type { TileArea } from '../core/world/zone';
import { facingTo } from './sheets';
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
  /** Those who stand by themselves, by the area they are on. */
  readonly apart = new Map<string, Phaser.GameObjects.Image>();
  private readonly places: { x: number; y: number; frame: number }[] = [];
  private readonly led = new Set<Phaser.GameObjects.Image>();
  private ms = 0;
  /** How far aside each stands for now, in px. */
  private readonly asides: { x: number; y: number }[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    readonly def: CrowdDef,
    private readonly areas: readonly TileArea[],
    apart: readonly { readonly area: string; readonly kind: CrowdKind; readonly tile: TilePoint }[],
    free: (x: number, y: number) => boolean,
  ) {
    const ranks = typeof def.mood === 'string' ? rankTiles(areas, free) : [];
    // Those who step aside are in nobody's way.
    this.tiles = [...(def.mood === 'ranks' ? ranks : []), ...apart.map(({ tile }) => tile)];
    if (typeof def.mood === 'string') this.places.push(...ranksOn(ranks, def.facing, def.folk));
    else this.march();
    const alone = this.places.length;
    this.places.push(...apart.map(({ tile, kind }) => apartOn(tile, kind, def.facing)));
    this.images = this.places.map(({ x, y, frame }) =>
      scene.add
        .image(x, y, CROWD, frame)
        .setOrigin(0.5, 1 - 16 / CROWD_SHEET.size)
        .setDepth(y),
    );
    apart.forEach(({ area }, i) => {
      const image = this.images[alone + i];
      if (image !== undefined) this.apart.set(area, image);
    });
  }

  update(delta: number): void {
    this.ms += delta;
    const marches = typeof this.def.mood !== 'string';
    if (marches) this.march();
    const { left, right, top, bottom } = this.scene.cameras.main.worldView;
    for (const [i, image] of this.images.entries()) {
      const place = this.places[i];
      if (place === undefined) continue;
      const { x, y, frame } = place;
      const seen =
        x > left - MARGIN && x < right + MARGIN && y > top - MARGIN && y < bottom + MARGIN;
      // Led by a scene, it goes where the scene takes it.
      if (!this.led.has(image)) image.setVisible(seen);
      if (seen && marches) image.setPosition(x, y).setDepth(y).setFrame(frame);
    }
  }

  /** They step aside for whoever comes by, and back once they are past. True if somebody is among them. */
  part(
    by: readonly { readonly x: number; readonly y: number }[],
    facing: Direction,
    delta: number,
  ): boolean {
    if (this.def.mood !== 'parts') return false;
    const share = 1 - Math.exp((-PARTS.ease * delta) / 1000);
    let among = false;
    for (const [i, image] of this.images.entries()) {
      const place = this.places[i];
      if (place === undefined || !image.visible) continue;
      const at = (this.asides[i] ??= { x: 0, y: 0 });
      let to = { x: 0, y: 0 };
      for (const one of by) {
        const off = asideFor(place, one, facing);
        if (Math.abs(off.x) + Math.abs(off.y) > Math.abs(to.x) + Math.abs(to.y)) to = off;
      }
      const parts = to.x !== 0 || to.y !== 0;
      if (parts) among = true;
      if (!parts && at.x === 0 && at.y === 0) continue;
      at.x += (to.x - at.x) * share;
      at.y += (to.y - at.y) * share;
      if (!parts && Math.abs(at.x) + Math.abs(at.y) < 0.5) at.x = at.y = 0;
      const [nearest] = by;
      image
        .setPosition(Math.round(place.x + at.x), Math.round(place.y + at.y))
        .setDepth(place.y + at.y)
        .setFrame(
          parts && nearest !== undefined
            ? facingFrame(place.frame, facingTo(image, nearest))
            : place.frame,
        );
    }
    return among;
  }

  /** A scene moves this one from now on. */
  lead(area: string): Phaser.GameObjects.Image | null {
    const image = this.apart.get(area) ?? null;
    if (image !== null) this.led.add(image);
    return image;
  }

  /** Those whose head has turned look at that point; the others have their back to it all. */
  look(turned: number, at: { readonly x: number; readonly y: number }): void {
    this.images.forEach((image, i) => {
      const { frame } = this.places[i] ?? {};
      if (frame === undefined) return;
      const to = facingTo(image, at);
      // Never by showing their back: that is how they look away.
      const seen = to !== 'up' ? to : at.x < image.x ? 'left' : 'right';
      const sees = turned > hash(i, 3, 214) * 0.95;
      image.setFrame(facingFrame(frame, sees ? seen : 'up'));
    });
  }

  /** All of them in that colour, or in their own. */
  tint(color: number | null): void {
    for (const image of this.images) {
      if (color === null) image.clearTint();
      else image.setTint(color);
    }
  }

  destroy(): void {
    for (const image of this.images) image.destroy();
  }

  private march(): void {
    const { mood, facing } = this.def;
    const [area] = this.areas;
    if (typeof mood !== 'string' && area !== undefined)
      marchAt(area, mood.march, facing, this.ms, this.places);
  }
}
