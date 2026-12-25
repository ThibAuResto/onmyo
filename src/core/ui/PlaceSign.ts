import { PLACE_SIGN } from '../../../data/ui/washi';

/** The sign that says where the player is, for a while, each time that changes (#338). */
export class PlaceSign {
  private current: string | null = null;
  private leftMs = 0;
  private strength = 0;

  /** The name to write; null before the first. */
  get name(): string | null {
    return this.current;
  }

  /** How strong it shows, 0 to 1. */
  get alpha(): number {
    return this.strength;
  }

  /**
   * `place` is where the player is, or null while nothing may show: the sign
   * hides at once, and what it had left waits.
   */
  update(deltaMs: number, place: string | null): void {
    if (place === null) {
      this.strength = 0;
      return;
    }
    if (place !== this.current) {
      this.current = place;
      this.leftMs = PLACE_SIGN.shownMs;
      this.strength = 0;
    }
    const step = deltaMs / PLACE_SIGN.fadeMs;
    this.strength =
      this.leftMs > 0 ? Math.min(1, this.strength + step) : Math.max(0, this.strength - step);
    this.leftMs = Math.max(0, this.leftMs - deltaMs);
  }
}
