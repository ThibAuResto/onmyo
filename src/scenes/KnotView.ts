import type Phaser from 'phaser';
import { KNOT } from '../../data/knots';
import { ACCENTS, KEY_PROMPT } from '../../data/ui/washi';
import type { Direction } from '../core/movement/Walker';
import type { Knot } from '../core/world/knot';

/** An arrow, five px to a side of its middle: its rows from the tip. */
const ARROW = [0, 1, 2, 3, 4] as const;

/** A knot as it is untied, over where it is tied: a paper with a side to pull a loop. */
export class KnotView {
  private readonly drawn: Phaser.GameObjects.Graphics;
  private shakeMs = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly knot: Knot,
    private readonly at: { readonly x: number; readonly y: number },
  ) {
    this.drawn = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
    this.draw();
  }

  tightens(): void {
    this.shakeMs = KNOT.shakeMs;
    this.draw();
  }

  update(delta: number): void {
    this.shakeMs = Math.max(0, this.shakeMs - delta);
    const left = this.shakeMs / KNOT.shakeMs;
    const aside = Math.round(Math.sin(left * Math.PI * 6) * left * KNOT.shakePx);
    this.drawn.setPosition(Math.round(this.at.x) + aside, Math.round(this.at.y));
  }

  destroy(): void {
    this.drawn.destroy();
  }

  draw(): void {
    const { cell, gap, pad, above } = KNOT;
    const { colors } = KEY_PROMPT;
    const { sides, done } = this.knot;
    const width = sides.length * cell + (sides.length - 1) * gap + 2 * pad;
    const height = cell + 2 * pad;
    const [left, top] = [-Math.round(width / 2), -above - height];
    const g = this.drawn.clear();
    g.fillStyle(colors.shadow, colors.shadowAlpha).fillRect(left, top + 2, width, height);
    g.fillStyle(colors.edge, 1).fillRect(left, top, width, height);
    g.fillStyle(colors.paper, 1).fillRect(left + 1, top + 1, width - 2, height - 2);
    sides.forEach((side, i) => {
      const x = left + pad + i * (cell + gap);
      const y = top + pad;
      const now = i === done;
      g.fillStyle(now ? ACCENTS.light : colors.pill, i < done ? 0.35 : 1);
      g.fillRect(x + 1, y, cell - 2, cell).fillRect(x, y + 1, cell, cell - 2);
      const middle = { x: x + cell / 2, y: y + cell / 2 };
      // Come loose: only the thread is left.
      if (i < done) g.fillStyle(colors.edge, 1).fillRect(x + 5, middle.y - 1, cell - 10, 2);
      else this.arrow(middle, side, colors.shadow, now ? 1 : 0.6);
    });
  }

  private arrow(
    { x, y }: { x: number; y: number },
    side: Direction,
    color: number,
    alpha: number,
  ): void {
    const g = this.drawn.fillStyle(color, alpha);
    const down = side === 'down' || side === 'right' ? 1 : -1;
    const upright = side === 'up' || side === 'down';
    const block = (along: number, across: number, long: number, wide: number): void => {
      // `along` runs from the tail to the tip.
      const from = down === 1 ? along : -along - long;
      if (upright) g.fillRect(x + across, y + from, wide, long);
      else g.fillRect(x + from, y + across, long, wide);
    };
    block(-7, -2, 7, 4);
    for (const row of ARROW) block(5 - row, -1 - row, 1, 2 + 2 * row);
    block(0, -6, 1, 12);
  }
}
