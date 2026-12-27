import type { GestureDef } from './model';

export type GestureResult = 'success' | 'miss';

/** The gesture action (`confirm`) went down or up at `atMs`, on the key events' clock. */
export interface GestureEdge {
  readonly kind: 'press' | 'release';
  readonly atMs: number;
}

export interface GestureOptions {
  /** When the gesture began, on the key events' clock (ms): the frame that started it. */
  readonly startMs?: number;
  /** `confirm` is already down when the gesture begins: the press that picked the attack. */
  readonly heldAtStart?: boolean;
}

/**
 * A hold carried over from the menu that ends sooner than this was only the
 * quick tap that picked the attack: it is ignored, and a new press is awaited.
 */
export const CARRY_GRACE_MS = 150;

/**
 * One gesture being played, timed on the real clock of the key events (ms),
 * never on frames: an edge counts at the moment it came, so a gesture judges
 * the same at 30, 60 and 120 fps, hitches included (#55).
 *
 * A deadline (end of the window, timeout, hold too long) is judged one frame
 * after it passes: a key event from before it can still come in the next
 * frame, when it was sent after the frame began. The first result sticks.
 */
export class GestureRun {
  private readonly startMs: number;
  private elapsed = 0;
  private holdStart: number | null = null;
  /** The current hold began before the gesture (kept down from the menu). */
  private carried = false;
  private outcome: GestureResult | null = null;

  constructor(
    readonly def: GestureDef,
    options: GestureOptions = {},
  ) {
    this.startMs = options.startMs ?? 0;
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
    return this.holdStart === null ? 0 : Math.max(0, this.elapsed - this.holdStart);
  }

  get result(): GestureResult | null {
    return this.outcome;
  }

  /** One frame at `nowMs`, with the edges seen in it, in order (same clock). */
  update(nowMs: number, edges: readonly GestureEdge[] = []): GestureResult | null {
    if (this.outcome !== null) return this.outcome;
    // Deadlines passed by the previous frame are settled: no edge from before them is left.
    const settled = this.elapsed;
    this.elapsed = Math.max(settled, nowMs - this.startMs);
    for (const edge of edges) {
      // An edge from before the start (sent late) counts as made at the start.
      this.edge(edge.kind, Math.max(0, edge.atMs - this.startMs));
      if (this.outcome !== null) return this.outcome;
    }

    const def = this.def;
    if (def.kind === 'tap') {
      if (settled >= def.durationMs) this.outcome = 'miss';
    } else if (this.holdStart === null) {
      if (settled >= def.timeoutMs) this.outcome = 'miss';
    } else if (settled - this.holdStart > def.maxMs) {
      this.outcome = 'miss';
    }
    return this.outcome;
  }

  /** One edge, `at` ms after the gesture began. */
  private edge(kind: GestureEdge['kind'], at: number): void {
    const def = this.def;
    if (def.kind === 'tap') {
      if (kind === 'press' && at >= (def.fromMs ?? 0))
        this.judge(Math.abs(at - def.targetMs) <= def.toleranceMs, at);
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
