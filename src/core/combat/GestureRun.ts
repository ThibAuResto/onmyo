import type { GestureDef } from './model';

export type GestureResult = 'success' | 'miss';

/** This frame's edges of the gesture action (`confirm`). */
export interface GestureInput {
  readonly pressed: boolean;
  readonly released: boolean;
  /** How long before the end of this frame the press came (ms). 0 by default. */
  readonly pressAgeMs?: number;
  /** How long before the end of this frame the release came (ms). 0 by default. */
  readonly releaseAgeMs?: number;
}

type EdgeKind = 'press' | 'release';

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
 * An edge counts at the moment it came, not at the end of its frame: its age
 * moves it back inside the frame (#55), so a gesture judges the same at 30,
 * 60 and 120 fps. The first result sticks.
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

  /** Time since the gesture began, in ms. Stops at the judged moment. */
  get elapsedMs(): number {
    return this.elapsed;
  }

  /** Length of the current hold, in ms; 0 when not holding. Stops at the judged moment. */
  get holdMs(): number {
    return this.holdStart === null ? 0 : this.elapsed - this.holdStart;
  }

  get result(): GestureResult | null {
    return this.outcome;
  }

  update(deltaMs: number, input: GestureInput): GestureResult | null {
    if (this.outcome !== null) return this.outcome;
    this.elapsed += deltaMs;
    const end = this.elapsed;
    // An age is real time, the delta game time (smoothed): keep the edge inside the frame.
    const at = (ageMs = 0): number => end - Math.min(Math.max(ageMs, 0), deltaMs);

    const edges: { kind: EdgeKind; at: number }[] = [];
    if (input.pressed) edges.push({ kind: 'press', at: at(input.pressAgeMs) });
    if (input.released) edges.push({ kind: 'release', at: at(input.releaseAgeMs) });
    // Same moment (ages unknown): a hold under way ends before a new one starts.
    const first: EdgeKind = this.holdStart === null ? 'press' : 'release';
    edges.sort((a, b) => a.at - b.at || (a.kind === first ? -1 : 1));
    for (const edge of edges) {
      this.edge(edge.kind, edge.at);
      if (this.outcome !== null) return this.outcome;
    }

    const def = this.def;
    if (def.kind === 'tap') {
      if (end >= def.durationMs) this.outcome = 'miss';
    } else if (this.holdStart === null) {
      if (end >= def.timeoutMs) this.outcome = 'miss';
    } else if (this.holdMs > def.maxMs) {
      this.outcome = 'miss';
    }
    return this.outcome;
  }

  /** One edge, `at` ms after the gesture began. */
  private edge(kind: EdgeKind, at: number): void {
    const def = this.def;
    if (def.kind === 'tap') {
      if (kind === 'press') {
        this.judge(Math.abs(at - def.targetMs) <= def.toleranceMs, at);
      }
      return;
    }

    if (this.holdStart === null) {
      // A release with no press seen is a key still held from before: ignored.
      if (kind === 'release') return;
      if (at >= def.timeoutMs) this.judge(false, at);
      else this.holdStart = at;
      return;
    }
    if (kind === 'press') return;
    const held = at - this.holdStart;
    if (this.carried && held < CARRY_GRACE_MS) {
      // Only the tap that picked the attack: wait for a real hold.
      this.holdStart = null;
      this.carried = false;
      return;
    }
    this.judge(held >= def.minMs && held <= def.maxMs, at);
  }

  /** Sets the result, and stops the clock at the moment it was judged. */
  private judge(success: boolean, at: number): void {
    this.outcome = success ? 'success' : 'miss';
    this.elapsed = at;
  }
}
