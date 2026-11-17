import type { GestureDef } from './model';

export type GestureResult = 'success' | 'miss';

/** This frame's edges of the gesture action (`confirm`). */
export interface GestureInput {
  readonly pressed: boolean;
  readonly released: boolean;
}

/**
 * One gesture being played, timed on delta time (ms), never on frames.
 * An edge counts at the end of the frame it came in. The first result sticks.
 */
export class GestureRun {
  private elapsed = 0;
  private holdStart: number | null = null;
  private outcome: GestureResult | null = null;

  constructor(readonly def: GestureDef) {}

  /** Time since the gesture began, in ms. */
  get elapsedMs(): number {
    return this.elapsed;
  }

  /** Share of the bar the cursor has swept (tap), or of the time left to start a hold. */
  get progress(): number {
    const end = this.def.kind === 'tap' ? this.def.durationMs : this.def.timeoutMs;
    return Math.min(1, this.elapsed / end);
  }

  /** Length of the current hold, in ms; 0 when not holding. */
  get holdMs(): number {
    return this.holdStart === null ? 0 : this.elapsed - this.holdStart;
  }

  get result(): GestureResult | null {
    return this.outcome;
  }

  update(deltaMs: number, input: GestureInput): GestureResult | null {
    if (this.outcome !== null) return this.outcome;
    this.elapsed += deltaMs;
    const def = this.def;

    if (def.kind === 'tap') {
      if (input.pressed) {
        const off = Math.abs(this.elapsed - def.targetMs);
        this.outcome = off <= def.toleranceMs ? 'success' : 'miss';
      } else if (this.elapsed >= def.durationMs) {
        this.outcome = 'miss';
      }
      return this.outcome;
    }

    if (this.holdStart === null) {
      // A release with no press seen is a key still held from before: ignored.
      if (input.pressed) this.holdStart = this.elapsed;
      else if (this.elapsed >= def.timeoutMs) this.outcome = 'miss';
    } else if (input.released) {
      const held = this.holdMs;
      this.outcome = held >= def.minMs && held <= def.maxMs ? 'success' : 'miss';
    } else if (this.holdMs > def.maxMs) {
      this.outcome = 'miss';
    }
    return this.outcome;
  }
}
