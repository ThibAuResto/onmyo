import type { FragmentId, TruthDef } from '../../../data/fragments';

/** The five fragments being put in the order things happened: a mistake undoes nothing. */
export class Assembly {
  private readonly left: FragmentId[];
  private at = 0;
  private down = 0;

  constructor(
    hand: readonly FragmentId[],
    private readonly truth: readonly TruthDef[],
  ) {
    this.left = [...hand];
  }

  /** Those still on the table. */
  get hand(): readonly FragmentId[] {
    return this.left;
  }

  get cursor(): number {
    return this.at;
  }

  /** How many are in their place. */
  get placed(): number {
    return this.down;
  }

  /** The line looked for, or null once the sentence is whole. */
  get line(): TruthDef | null {
    return this.truth[this.down] ?? null;
  }

  move(by: number): void {
    const { length } = this.left;
    if (length > 0) this.at = (((this.at + by) % length) + length) % length;
  }

  /** Lays the one under the cursor: true if the sentence rings true. */
  lay(): boolean {
    if (this.line === null || this.left[this.at] !== this.line.fragment) return false;
    this.left.splice(this.at, 1);
    this.at = Math.min(this.at, Math.max(0, this.left.length - 1));
    this.down++;
    return true;
  }
}
