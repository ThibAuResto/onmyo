import type Phaser from 'phaser';
import { DRIFTS, type DriftDef, FIREFLIES } from '../../data/air';
import type { ZoneKey } from '../../data/maps/zones';
import type { Season } from '../../data/seasons';
import { hexNumber } from '../core/art/pixels';
import { driftAt, firefliesAt, runsOf } from '../core/world/air';

const GLOW = hexNumber(FIREFLIES.glow);
const CORE = hexNumber(FIREFLIES.core);

type Dab = readonly [x: number, y: number, width: number, color: number];

/** Each drawing in each of its colours, worked out once: they show by dozens, each frame. */
const dabsOf = ({ turns, colors }: DriftDef): (readonly Dab[])[][] =>
  turns.map((art) =>
    colors.map((set) =>
      runsOf(art).map(({ x, y, width, letter }): Dab => [
        x,
        y,
        width,
        hexNumber(set[letter] ?? ''),
      ]),
    ),
  );

/** The air of a zone (#326): what the wind carries, and the fireflies at night. */
export class AirSky {
  /** What drifts: the hour lights it like the rest. */
  readonly drifting: Phaser.GameObjects.Graphics;
  private readonly lights: Phaser.GameObjects.Graphics;
  private readonly drift: { readonly def: DriftDef; readonly dabs: (readonly Dab[])[][] } | null;
  private readonly fireflies: boolean;
  private ms = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    zone: ZoneKey,
    season: Season,
  ) {
    const def = DRIFTS[season];
    this.drift = def === undefined ? null : { def, dabs: dabsOf(def) };
    this.fireflies = FIREFLIES.seasons.includes(season) && FIREFLIES.zones.includes(zone);
    this.drifting = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
    this.lights = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  }

  /** `night` from 0 to 1: how much the fireflies show. */
  update(delta: number, night: number): void {
    this.ms += delta;
    const view = this.scene.cameras.main.worldView;
    this.drawDrift(view);
    this.lights.clear();
    if (!this.fireflies || night === 0) return;
    for (const { x, y, glow } of firefliesAt(FIREFLIES, this.ms, view)) {
      const alpha = glow * night;
      // A halo in flat steps, like the lanterns': a cross, then a square.
      this.lights.fillStyle(GLOW, alpha * 0.16);
      this.lights.fillRect(x - 3, y - 1, 8, 4).fillRect(x - 1, y - 3, 4, 8);
      this.lights.fillStyle(GLOW, alpha * 0.6).fillRect(x - 1, y, 4, 2);
      this.lights.fillRect(x, y - 1, 2, 4);
      this.lights.fillStyle(CORE, alpha).fillRect(x, y, 2, 2);
    }
  }

  private drawDrift(view: Phaser.Geom.Rectangle): void {
    if (this.drift === null) return;
    const { def, dabs } = this.drift;
    this.drifting.clear();
    for (const { x, y, turn, color } of driftAt(def, this.ms, view)) {
      for (const [dx, dy, width, fill] of dabs[turn]?.[color] ?? [])
        this.drifting.fillStyle(fill).fillRect(x + dx, y + dy, width, 1);
    }
  }
}
