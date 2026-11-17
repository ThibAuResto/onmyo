import { describe, expect, it } from 'vitest';
import { GestureRun, type GestureInput } from './GestureRun';
import type { HoldGesture, TapGesture } from './model';

const TAP: TapGesture = { kind: 'tap', durationMs: 1000, targetMs: 600, toleranceMs: 100 };
const HOLD: HoldGesture = { kind: 'hold', minMs: 500, maxMs: 800, timeoutMs: 2000 };

const IDLE: GestureInput = { pressed: false, released: false };
const PRESS: GestureInput = { pressed: true, released: false };
const RELEASE: GestureInput = { pressed: false, released: true };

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

  it('changes nothing for a tap gesture', () => {
    const run = new GestureRun(TAP, { heldAtStart: true });
    wait(run, 550);
    expect(run.update(10, PRESS)).toBe('success');
  });
});
