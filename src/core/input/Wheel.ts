/** Pixels the wheel turns for one line of a list: half a notch of most mice. */
const STEP_PX = 50;
/** A line, then a page, in the units a browser may count in. */
const UNIT_PX = [1, 25, 300] as const;

/** Turns what the wheel, or two fingers on a trackpad, scroll into whole lines (#534). */
export class Wheel {
  private leftPx = 0;
  private lines = 0;

  /** A browser's wheel event: how far, and its `deltaMode`. */
  turn(delta: number, mode: number): void {
    const px = delta * (UNIT_PX[mode] ?? 1);
    // Turned back, it answers at once.
    if (px * this.leftPx < 0) this.leftPx = 0;
    this.leftPx += px;
    const lines = Math.trunc(this.leftPx / STEP_PX);
    this.leftPx -= lines * STEP_PX;
    this.lines += lines;
  }

  /** Lines turned since the last call, down the list above 0. */
  take(): number {
    const { lines } = this;
    this.lines = 0;
    return lines;
  }
}
