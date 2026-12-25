import type Phaser from 'phaser';
import { ART_PALETTE as P } from '../../data/palette';
import { RAIN } from '../../data/rain';
import { SNOWFLAKES } from '../../data/snow';
import { hexNumber } from '../core/art/pixels';
import { dropsAt, splashesAt } from '../core/world/rainfall';
import { flakesAt } from '../core/world/snowfall';

type Weather = 'snow' | 'rain';
type Draw = (g: Phaser.GameObjects.Graphics, ms: number, view: Phaser.Geom.Rectangle) => void;

const SNOW = hexNumber(P.snow[3]);
const DROP = hexNumber(P.water[2]);

/** What falls, `left` from 1 to 0 as it stops. */
const FALLS: Readonly<Record<Weather, { readonly endMs: number; draw(left: number): Draw }>> = {
  snow: {
    endMs: SNOWFLAKES.endMs,
    draw: (left) => (g, ms, view) => {
      g.fillStyle(SNOW, SNOWFLAKES.alpha * left);
      for (const { x, y, size } of flakesAt(SNOWFLAKES, ms, view)) g.fillRect(x, y, size, size);
    },
  },
  rain: {
    endMs: RAIN.endMs,
    draw: (left) => (g, ms, view) => {
      g.fillStyle(DROP, RAIN.alpha * left);
      for (const { x, y, length } of dropsAt(RAIN, ms, view)) {
        // Whole pixels, one step aside half way: a slanted line of pixel art.
        const half = Math.ceil(length / 2);
        g.fillRect(x, y, 1, half).fillRect(x - 1, y + half, 1, length - half);
      }
      for (const { x, y, age } of splashesAt(RAIN, ms, view)) {
        const wide = 1 + Math.floor(age * 4);
        g.fillStyle(DROP, RAIN.splashAlpha * left * (1 - age));
        g.fillRect(x - wide, y, 2, 1).fillRect(x + wide - 1, y, 2, 1);
        if (age > 0.3) g.fillRect(x - 1, y + 1, 3, 1);
      }
    },
  },
};

/** The first snow (#305) or the rains of summer (#351), over everything in the zone. */
export class WeatherSky {
  /** From 1 to 0 as it stops. */
  left = 1;
  private readonly graphics: Phaser.GameObjects.Graphics;
  private ms = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly kind: Weather,
  ) {
    this.graphics = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  }

  update(delta: number, falling: boolean): void {
    const { endMs, draw } = FALLS[this.kind];
    if (!falling) this.left = Math.max(0, this.left - delta / endMs);
    this.graphics.clear();
    if (this.left === 0) return;
    this.ms += delta;
    draw(this.left)(this.graphics, this.ms, this.scene.cameras.main.worldView);
  }
}
