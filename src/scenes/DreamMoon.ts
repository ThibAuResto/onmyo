import Phaser from 'phaser';
import { DREAM_MOON } from '../../data/dream';
import { parseHex } from '../core/art/pixels';
import { TILE } from './screen';

const toneOf = (hex: string): number => Phaser.Display.Color.GetColor(...parseHex(hex));
const NAME = 'dream-moon';

/** The moon in the pond of the dreams (data/dream.ts): the water moves it, touched or not. */
export class DreamMoon extends Phaser.GameObjects.Graphics {
  /** How much the water is stirred, and how open the moon is, from 0 to 1. */
  stirred = 0;
  open = 1;
  private readonly tone = toneOf(DREAM_MOON.tone);
  private readonly shade = toneOf(DREAM_MOON.shade);

  constructor(scene: Phaser.Scene) {
    super(scene, { x: DREAM_MOON.at.x * TILE, y: DREAM_MOON.at.y * TILE });
    // On the water, under whoever walks; unlit, it shines by itself.
    this.setName(NAME).setDepth(-0.4).setAlpha(DREAM_MOON.alpha);
    scene.add.existing(this);
    this.redraw();
    scene.time.addEvent({ delay: DREAM_MOON.drawMs, loop: true, callback: () => this.redraw() });
  }

  static of(scene: Phaser.Scene): DreamMoon | null {
    const moon = scene.children.getByName(NAME);
    return moon instanceof DreamMoon ? moon : null;
  }

  private redraw(): void {
    const { radius, flat, seas, still, broken } = DREAM_MOON;
    const high = Math.round(radius * flat * this.open);
    const slide = still + (broken - still) * this.stirred;
    const beat = Math.floor(this.scene.time.now / DREAM_MOON.drawMs);
    this.clear();
    for (let row = -high; row <= high; row += 2) {
      const half = Math.round(radius * Math.sqrt(1 - (row / (high + 1)) ** 2));
      const wave = Math.sin(row * 0.19 + beat * 0.45) + Math.sin(row * 0.07 - beat * 0.3);
      // Stirred, it comes apart: dark water between its rows.
      if (this.stirred > 0.25 && Math.sin(row * 0.55 + beat * 0.7) > 1.6 - this.stirred * 1.3)
        continue;
      const x = Math.round((wave * slide) / 2);
      this.fillStyle(this.tone).fillRect(x - half, row, half * 2, 2);
      for (const sea of seas) {
        const away = (row / flat - sea.y * radius) / (sea.half * radius);
        if (Math.abs(away) >= 1 || this.open < 1) continue;
        const wide = Math.round(sea.half * radius * Math.sqrt(1 - away ** 2));
        this.fillStyle(this.shade).fillRect(
          x + Math.round(sea.x * radius) - wide,
          row,
          wide * 2,
          2,
        );
      }
    }
  }
}
