import { describe, expect, it } from 'vitest';
import { GestureRun, type GestureEdge } from './GestureRun';
import type { HoldGesture, TapGesture } from './model';

const TAP: TapGesture = { kind: 'tap', durationMs: 1000, targetMs: 600, toleranceMs: 100 };
const HOLD: HoldGesture = { kind: 'hold', minMs: 500, maxMs: 800, timeoutMs: 2000 };

/** The frame clock of each run, in ms since it began. */
const clocks = new WeakMap<GestureRun, number>();

/** One frame of `stepMs`, with these edges dated at its end. */
function step(run: GestureRun, stepMs: number, ...kinds: GestureEdge['kind'][]) {
  const now = (clocks.get(run) ?? 0) + stepMs;
  clocks.set(run, now);
  return run.update(
    now,
    kinds.map((kind) => ({ kind, atMs: now })),
  );
}

/** One frame of `stepMs`, with these edges at their own time. */
function frame(run: GestureRun, stepMs: number, edges: readonly GestureEdge[]) {
  const now = (clocks.get(run) ?? 0) + stepMs;
  clocks.set(run, now);
  return run.update(now, edges);
}

/** Runs `ms` of idle frames of `stepMs` each. */
function wait(run: GestureRun, ms: number, stepMs = 10): void {
  for (let t = 0; t < ms; t += stepMs) step(run, stepMs);
}

const FRAME_RATES = [30, 60, 120] as const;

/**
 * Plays key edges at `fps`, the way the game sees them: each edge shows up at
 * the end of the frame it came in, with its own time. `frames` overrides the
 * length of some frames (a hitch). Returns the run once judged.
 */
function play(
  def: TapGesture | HoldGesture,
  fps: number,
  edges: readonly GestureEdge[],
  frames: Readonly<Record<number, number>> = {},
): GestureRun {
  const run = new GestureRun(def);
  let end = 0;
  for (let i = 0; run.result === null && end < 5000; i++) {
    const start = end;
    end += frames[i] ?? 1000 / fps;
    run.update(
      end,
      edges.filter((e) => e.atMs > start && e.atMs <= end),
    );
  }
  return run;
}

const press = (atMs: number): GestureEdge => ({ kind: 'press', atMs });
const release = (atMs: number): GestureEdge => ({ kind: 'release', atMs });

describe('GestureRun, tap', () => {
  it('succeeds on a press inside the window', () => {
    const run = new GestureRun(TAP);
    wait(run, 550);
    expect(step(run, 10, 'press')).toBe('success');
    expect(run.result).toBe('success');
  });

  it('misses on a press too early or too late', () => {
    const early = new GestureRun(TAP);
    wait(early, 400);
    expect(step(early, 10, 'press')).toBe('miss');

    const late = new GestureRun(TAP);
    wait(late, 750);
    expect(step(late, 10, 'press')).toBe('miss');
  });

  it('misses one frame after the end, when nothing was pressed', () => {
    const run = new GestureRun(TAP);
    wait(run, 1000);
    // The end has passed, but a press from before it may still come in this frame.
    expect(run.result).toBeNull();
    expect(step(run, 10)).toBe('miss');
  });

  it('keeps its first result', () => {
    const run = new GestureRun(TAP);
    step(run, 10, 'press');
    wait(run, 590);
    expect(step(run, 10, 'press')).toBe('miss');
  });

  it.each(FRAME_RATES)('judges a press by its real time, at %i fps', (fps) => {
    // TAP window: 500 to 700 ms.
    expect(play(TAP, fps, [press(695)]).result).toBe('success');
    expect(play(TAP, fps, [press(505)]).result).toBe('success');
    expect(play(TAP, fps, [press(705)]).result).toBe('miss');
    expect(play(TAP, fps, [press(495)]).result).toBe('miss');
  });

  it('judges a press by its real time through a hitch', () => {
    // Frame 20 lasts 60 ms instead of 33: the press inside it keeps its time.
    expect(play(TAP, 30, [press(695)], { 20: 60 }).result).toBe('success');
  });

  it('counts the time from the frame that started it', () => {
    const run = new GestureRun(TAP, { startMs: 10_000 });
    run.update(10_300);
    expect(run.elapsedMs).toBe(300);
    expect(run.update(10_620, [press(10_610)])).toBe('success');
    expect(run.elapsedMs).toBe(610);
  });

  it('counts a press from before the start as made at the start', () => {
    const run = new GestureRun(TAP, { startMs: 1000 });
    expect(run.update(1030, [press(995)])).toBe('miss');
    expect(run.elapsedMs).toBe(0);
  });

  it('counts a press that came in late, even past the end', () => {
    const run = new GestureRun({ ...TAP, targetMs: 950, toleranceMs: 50 });
    wait(run, 1000);
    // Pressed at 998 ms, but seen only in the frame after the end.
    expect(frame(run, 10, [press(998)])).toBe('success');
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
    step(run, 10, 'press');
    wait(run, 600);
    expect(run.holdMs).toBe(600);
    expect(step(run, 10, 'release')).toBe('success');
  });

  it('misses on a release too soon', () => {
    const run = new GestureRun(HOLD);
    step(run, 10, 'press');
    wait(run, 300);
    expect(step(run, 10, 'release')).toBe('miss');
  });

  it('misses one frame after the hold goes past the window', () => {
    const run = new GestureRun(HOLD);
    step(run, 10, 'press');
    wait(run, 810);
    // Held 810 ms by now, past 800, but a release from before 800 may still come.
    expect(run.result).toBeNull();
    expect(step(run, 10)).toBe('miss');
  });

  it('misses one frame after the timeout, when no hold started', () => {
    const run = new GestureRun(HOLD);
    wait(run, 2000);
    expect(run.result).toBeNull();
    expect(step(run, 10)).toBe('miss');
  });

  it.each(FRAME_RATES)('judges a hold by its real length, at %i fps', (fps) => {
    // HOLD window: 500 to 800 ms.
    expect(play(HOLD, fps, [press(100), release(895)]).result).toBe('success');
    expect(play(HOLD, fps, [press(100), release(605)]).result).toBe('success');
    expect(play(HOLD, fps, [press(100), release(905)]).result).toBe('miss');
    expect(play(HOLD, fps, [press(100), release(595)]).result).toBe('miss');
  });

  it.each(FRAME_RATES)('counts a press just before the timeout, at %i fps', (fps) => {
    expect(play(HOLD, fps, [press(1995), release(2595)]).result).toBe('success');
  });

  it('misses a press after the timeout', () => {
    const run = new GestureRun(HOLD);
    wait(run, 2000);
    expect(frame(run, 10, [press(2005)])).toBe('miss');
  });

  it('counts a release that came in late, even past the window', () => {
    const run = new GestureRun(HOLD);
    step(run, 100, 'press');
    wait(run, 810);
    // Released at 895 ms (held 795), seen only in the frame after 900.
    expect(frame(run, 10, [release(895)])).toBe('success');
  });

  it('stops the clock at the judged release', () => {
    const run = play(HOLD, 30, [press(100), release(750)]);
    expect(run.holdMs).toBe(650);
    expect(run.elapsedMs).toBe(750);
  });

  it('judges a press and a release in one frame as a hold that short', () => {
    const run = new GestureRun(HOLD);
    expect(frame(run, 33, [press(3), release(28)])).toBe('miss');
  });

  it('ends a hold at its own release, in a busy frame', () => {
    const run = new GestureRun(HOLD);
    step(run, 10, 'press');
    wait(run, 600);
    // Released at 615 (held 605), pressed again, released again.
    expect(frame(run, 33, [release(615), press(625), release(640)])).toBe('success');
    expect(run.holdMs).toBe(605);
  });

  it('ignores a release with no press seen', () => {
    const run = new GestureRun(HOLD);
    expect(step(run, 10, 'release')).toBeNull();
    expect(run.holdMs).toBe(0);
  });
});

describe('GestureRun, hold with confirm already down (kept from the menu)', () => {
  it('counts the hold from the start: released in the window is a success', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 600);
    expect(run.holdMs).toBe(600);
    expect(step(run, 10, 'release')).toBe('success');
  });

  it('misses when released too soon, past the quick tap that picked the attack', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 300);
    expect(step(run, 10, 'release')).toBe('miss');
  });

  it('ignores the end of a quick tap, then judges a new hold normally', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    wait(run, 50);
    expect(step(run, 10, 'release')).toBeNull();
    expect(run.holdMs).toBe(0);
    step(run, 10, 'press');
    wait(run, 600);
    expect(step(run, 10, 'release')).toBe('success');
  });

  it('ignores the quick tap, then takes a press in the same frame as a new hold', () => {
    const run = new GestureRun(HOLD, { heldAtStart: true });
    expect(frame(run, 33, [release(3), press(20)])).toBeNull();
    expect(run.holdMs).toBe(13);
    wait(run, 600);
    expect(step(run, 10, 'release')).toBe('success');
  });

  it('changes nothing for a tap gesture', () => {
    const run = new GestureRun(TAP, { heldAtStart: true });
    wait(run, 550);
    expect(step(run, 10, 'press')).toBe('success');
  });
});
