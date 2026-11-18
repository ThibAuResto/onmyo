import { describe, expect, it } from 'vitest';
import { GestureRun, type GestureInput } from './GestureRun';
import type { HoldGesture, TapGesture } from './model';

const TAP: TapGesture = { kind: 'tap', durationMs: 1000, targetMs: 600, toleranceMs: 100 };
const HOLD: HoldGesture = { kind: 'hold', minMs: 500, maxMs: 800, timeoutMs: 2000 };

const IDLE: GestureInput = { pressed: false, released: false };
const PRESS: GestureInput = { pressed: true, released: false };
const RELEASE: GestureInput = { pressed: false, released: true };

interface KeyEdge {
  readonly kind: 'press' | 'release';
  /** Real time of the key event, in ms since the gesture began. */
  readonly at: number;
}

const FRAME_RATES = [30, 60, 120] as const;

/**
 * Plays real-time key edges at `fps`, the way the game sees them: each edge
 * shows up at the end of its frame, dated by its age. Returns the result.
 */
function play(
  def: TapGesture | HoldGesture,
  fps: number,
  edges: readonly KeyEdge[],
  options?: { heldAtStart?: boolean },
): GestureRun {
  const run = new GestureRun(def, options);
  const frameMs = 1000 / fps;
  for (let end = frameMs; run.result === null && end < 5000; end += frameMs) {
    const inFrame = edges.filter((e) => e.at > end - frameMs && e.at <= end);
    const press = inFrame.find((e) => e.kind === 'press');
    const release = inFrame.filter((e) => e.kind === 'release').at(-1);
    run.update(frameMs, {
      pressed: press !== undefined,
      released: release !== undefined,
      pressAgeMs: press === undefined ? 0 : end - press.at,
      releaseAgeMs: release === undefined ? 0 : end - release.at,
    });
  }
  return run;
}

/** Runs `ms` of idle frames of `stepMs` each. */
function wait(run: GestureRun, ms: number, stepMs = 10): void {
  for (let t = 0; t < ms; t += stepMs) run.update(stepMs, IDLE);
}

describe('GestureRun, tap', () => {
  it('succeeds on a press inside the window', () => {
    const run = new GestureRun(TAP);
    wait(run, 550);
    expect(run.update(10, PRESS)).toBe('success');
    expect(run.result).toBe('success');
  });

  it('misses on a press too early or too late', () => {
    const early = new GestureRun(TAP);
    wait(early, 400);
    expect(early.update(10, PRESS)).toBe('miss');

    const late = new GestureRun(TAP);
    wait(late, 750);
    expect(late.update(10, PRESS)).toBe('miss');
  });

  it('misses when nothing is pressed before the end', () => {
    const run = new GestureRun(TAP);
    wait(run, 990);
    expect(run.result).toBeNull();
    expect(run.update(10, IDLE)).toBe('miss');
  });

  it('keeps its first result', () => {
    const run = new GestureRun(TAP);
    run.update(10, PRESS);
    wait(run, 590);
    expect(run.update(10, PRESS)).toBe('miss');
  });

  it('judges the same whatever the frame rate', () => {
    const fast = new GestureRun(TAP);
    const slow = new GestureRun(TAP);
    for (let i = 0; i < 72; i++) fast.update(1000 / 120, IDLE);
    for (let i = 0; i < 18; i++) slow.update(1000 / 30, IDLE);
    expect(fast.update(0, PRESS)).toBe(slow.update(0, PRESS));
  });

  it.each(FRAME_RATES)('judges a press by its real time, at %i fps', (fps) => {
    // TAP window: 500 to 700 ms.
    expect(play(TAP, fps, [{ kind: 'press', at: 695 }]).result).toBe('success');
    expect(play(TAP, fps, [{ kind: 'press', at: 505 }]).result).toBe('success');
    expect(play(TAP, fps, [{ kind: 'press', at: 705 }]).result).toBe('miss');
    expect(play(TAP, fps, [{ kind: 'press', at: 495 }]).result).toBe('miss');
  });

  it('never dates a press outside its frame', () => {
    const run = new GestureRun(TAP);
    wait(run, 700);
    // Real age past the (smoothed) delta: the press stays in this frame, at 700.
    expect(run.update(50, { ...PRESS, pressAgeMs: 200 })).toBe('success');
    expect(run.elapsedMs).toBe(700);

    const negative = new GestureRun(TAP);
    wait(negative, 690);
    expect(negative.update(20, { ...PRESS, pressAgeMs: -5 })).toBe('miss');
  });

  it('tells how long it has run', () => {
    const run = new GestureRun(TAP);
    wait(run, 500);
    expect(run.elapsedMs).toBe(500);
  });
});

describe('GestureRun, hold', () => {
  it('succeeds on a release inside the window', () => {
    const run = new GestureRun(HOLD);
    wait(run, 200);
    run.update(10, PRESS);
    wait(run, 600);
    expect(run.holdMs).toBe(600);
    expect(run.update(10, RELEASE)).toBe('success');
  });

  it('misses on a release too soon', () => {
    const run = new GestureRun(HOLD);
    run.update(10, PRESS);
    wait(run, 300);
    expect(run.update(10, RELEASE)).toBe('miss');
  });

  it('misses as soon as the hold goes past the window', () => {
    const run = new GestureRun(HOLD);
    run.update(10, PRESS);
    wait(run, 790);
    expect(run.result).toBeNull();
    expect(run.update(20, IDLE)).toBe('miss');
  });

  it('misses when no hold starts before the timeout', () => {
    const run = new GestureRun(HOLD);
    wait(run, 1990);
    expect(run.update(10, IDLE)).toBe('miss');
  });

  it.each(FRAME_RATES)('judges a hold by its real length, at %i fps', (fps) => {
    // HOLD window: 500 to 800 ms.
    const hold = (from: number, to: number): KeyEdge[] => [
      { kind: 'press', at: from },
      { kind: 'release', at: to },
    ];
    expect(play(HOLD, fps, hold(100, 895)).result).toBe('success');
    expect(play(HOLD, fps, hold(100, 605)).result).toBe('success');
    expect(play(HOLD, fps, hold(100, 905)).result).toBe('miss');
    expect(play(HOLD, fps, hold(100, 595)).result).toBe('miss');
  });

  it.each(FRAME_RATES)('counts a press just before the timeout, at %i fps', (fps) => {
    const late = [
      { kind: 'press', at: 1995 },
      { kind: 'release', at: 2595 },
    ] as const;
    expect(play(HOLD, fps, late).result).toBe('success');
  });

  it('stops the clock at the judged release', () => {
    const run = play(HOLD, 30, [
      { kind: 'press', at: 100 },
      { kind: 'release', at: 750 },
    ]);
    expect(run.holdMs).toBe(650);
  });

  it('judges a press and a release in one frame as a hold that short', () => {
    const run = new GestureRun(HOLD);
    expect(run.update(33, { ...PRESS, released: true, pressAgeMs: 30, releaseAgeMs: 5 })).toBe(
      'miss',
    );
  });

  it('ignores a release with no press seen', () => {
    const run = new GestureRun(HOLD);
    expect(run.update(10, RELEASE)).toBeNull();
    expect(run.holdMs).toBe(0);
  });
});

describe('GestureRun, hold with confirm already down (kept from the menu)', () => {
  it('counts the hold from the start: released in the window is a success', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 600);
    expect(run.holdMs).toBe(600);
    expect(run.update(10, RELEASE)).toBe('success');
  });

  it('misses when released too soon, past the quick tap that picked the attack', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 300);
    expect(run.update(10, RELEASE)).toBe('miss');
  });

  it('ignores the end of a quick tap, then judges a new hold normally', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 50);
    expect(run.update(10, RELEASE)).toBeNull();
    expect(run.holdMs).toBe(0);
    run.update(10, PRESS);
    wait(run, 600);
    expect(run.update(10, RELEASE)).toBe('success');
  });

  it('ignores the quick tap, then takes a press in the same frame as a new hold', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    // Released at 3 ms, pressed again at 20 ms, frame ends at 33 ms.
    expect(
      run.update(33, { pressed: true, released: true, pressAgeMs: 13, releaseAgeMs: 30 }),
    ).toBeNull();
    expect(run.holdMs).toBe(13);
    wait(run, 600);
    expect(run.update(10, RELEASE)).toBe('success');
  });

  it('keeps the carried hold when the release and a press share a moment', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 600);
    // Ages unknown: the hold under way ends first, and is judged.
    expect(run.update(10, { pressed: true, released: true })).toBe('success');
  });

  it('changes nothing for a tap gesture', () => {
    const run = new GestureRun(TAP, { heldAtStart: true });
    wait(run, 550);
    expect(run.update(10, PRESS)).toBe('success');
  });
});
