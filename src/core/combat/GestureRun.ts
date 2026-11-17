import type { GestureDef } from './model';

export type GestureResult = 'success' | 'miss';

/** This frame's edges of the gesture action (`confirm`). */
export interface GestureInput {
  readonly pressed: boolean;
  readonly released: boolean;
}

export interface GestureOptions {
  /** `confirm` is already down when the gesture begins: the press that picked the attack. */
  readonly heldAtStart?: boolean;
}

/**
 * A hold carried over from the menu that ends sooner than this was only the
 * quick tap that picked the attack: it is ignored, and a new press is awaited.
 */
export const CARRY_GRACE_MS = 150;

/**
 * One gesture being played, timed on delta time (ms), never on frames.
 * An edge counts at the end of the frame it came in. The first result sticks.
 */
export class GestureRun {
  private elapsed = 0;
  private holdStart: number | null = null;
  /** The current hold began before the gesture (kept down from the menu). */
  private carried = false;
  private outcome: GestureResult | null = null;

  constructor(
    readonly def: GestureDef,
    options: GestureOptions = {},
  ) {
    // Keeping the key down from the menu is the natural way to start a hold.
    if (def.kind === 'hold' && options.heldAtStart === true) {
      this.holdStart = 0;
      this.carried = true;
    }
  }

  /** Time since the gesture began, in ms. */
  get elapsedMs(): number {
    return this.elapsed;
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
      if (this.carried && held < CARRY_GRACE_MS) {
        // Only the tap that picked the attack: wait for a real hold.
        this.holdStart = null;
        this.carried = false;
        return null;
      }
      this.outcome = held >= def.minMs && held <= def.maxMs ? 'success' : 'miss';
    } else if (this.holdMs > def.maxMs) {
      this.outcome = 'miss';
    }
    return this.outcome;
  }
}
