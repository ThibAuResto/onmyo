import { SIGN } from '../../../data/ui/washi';

/** A small paper that says one thing for a while, then fades by itself (#338, #341). */
export class Sign {
  private leftMs = 0;
  private strength = 0;

  /** How strong it shows, 0 to 1. */
  get alpha(): number {
    return this.strength;
  }

  /** Still has something to say, shown or waiting. */
  get busy(): boolean {
    return this.leftMs > 0 || this.strength > 0;
  }

  /** How long it has shown for, in ms. */
  get ageMs(): number {
    return SIGN.shownMs - this.leftMs;
  }

  /** Shows from the start. */
  say(): void {
    this.leftMs = SIGN.shownMs;
    this.strength = 0;
  }

  /** While nothing may show, it hides at once, and what it had left waits. */
  update(deltaMs: number, mayShow: boolean): void {
    if (!mayShow) {
      this.strength = 0;
      return;
    }
    const step = deltaMs / SIGN.fadeMs;
    this.strength =
      this.leftMs > 0 ? Math.min(1, this.strength + step) : Math.max(0, this.strength - step);
    this.leftMs = Math.max(0, this.leftMs - deltaMs);
  }
}
