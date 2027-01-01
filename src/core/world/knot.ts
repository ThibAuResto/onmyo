import type { Direction } from '../movement/Walker';

const WAYS: readonly Direction[] = ['up', 'right', 'down', 'left'];

/** What a pull does to a knot. */
export type Pull = 'loosens' | 'tightens' | 'opens';

/**
 * A knot to untie (docs/spells.md, Hodoki): its loops come loose one by one,
 * each on its own side. Pulled the wrong way, it tightens again, in another
 * order: nothing else is lost. `random` gives numbers from 0 to 1. One that `keeps`
 * never takes back a loop it has let go.
 */
export class Knot {
  private order: readonly Direction[];
  private loose = 0;

  constructor(
    private readonly loops: number,
    private readonly random: () => number,
    private readonly keeps = false,
  ) {
    this.order = this.tied();
  }

  /** The side of each loop, in order. */
  get sides(): readonly Direction[] {
    return this.order;
  }

  /** How many are loose. */
  get done(): number {
    return this.loose;
  }

  get open(): boolean {
    return this.loose >= this.loops;
  }

  pull(side: Direction): Pull {
    if (this.open) return 'opens';
    if (side !== this.order[this.loose]) {
      if (!this.keeps) this.loose = 0;
      this.order = [...this.order.slice(0, this.loose), ...this.tied().slice(this.loose)];
      return 'tightens';
    }
    this.loose += 1;
    return this.open ? 'opens' : 'loosens';
  }

  /** Never the same side twice in a row: each loop is a press of its own. */
  private tied(): readonly Direction[] {
    const sides: Direction[] = [];
    for (let i = 0; i < this.loops; i++) {
      const left = WAYS.filter((side) => side !== sides.at(-1));
      sides.push(left[Math.min(left.length - 1, Math.floor(this.random() * left.length))] ?? 'up');
    }
    return sides;
  }
}
