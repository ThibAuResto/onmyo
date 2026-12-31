import { describe, expect, it } from 'vitest';
import { seeded } from '../../testing/random';
import { rollGesture as rollWith } from './gestureRoll';
import { CARRY_GRACE_MS, GestureRun, type GestureEdge } from './GestureRun';
import type { GestureDef, HoldGesture, TapGesture } from './model';

const TAP: TapGesture = { kind: 'tap', durationMs: 1000, targetMs: 600, toleranceMs: 100 };
const HOLD: HoldGesture = { kind: 'hold', minMs: 500, maxMs: 800, timeoutMs: 2000 };

const always = (value: number) => () => value;
/** Rolls with a hold bar a third longer than the longest hold. */
const rollGesture = (
  ...args: Parameters<typeof rollWith> extends [...infer A, number] ? A : never
) => rollWith(...args, 1.3);

describe('rollGesture, tap', () => {
  it('keeps the gesture as it is with no variance and a normal tempo', () => {
    expect(rollGesture(TAP, {}, always(0.3))).toEqual(TAP);
  });

  it('runs the bar faster with the tempo of the species, the tolerance kept', () => {
    expect(rollGesture(TAP, { tempo: 2 }, always(0.3))).toEqual({
      kind: 'tap',
      durationMs: 500,
      targetMs: 300,
      toleranceMs: 100,
    });
  });

  it('is slower and wider under Yodomi: as much of the bar, for longer', () => {
    expect(rollGesture(TAP, { slowness: 2 }, always(0.3))).toEqual({
      kind: 'tap',
      durationMs: 2000,
      targetMs: 1200,
      toleranceMs: 200,
    });
    const plain = rollGesture(HOLD, {}, always(0.5));
    const slow = rollGesture(HOLD, { slowness: 2 }, always(0.5));
    if (plain.kind !== 'hold' || slow.kind !== 'hold') throw new Error('not a hold');
    expect(slow.maxMs - slow.minMs).toBe(2 * (plain.maxMs - plain.minMs));
    expect(slow.barMs).toBe(2 * (plain.barMs ?? 0));
  });

  it('draws the speed, then the place of the zone', () => {
    // Speed: 1 + 0.5 × 0.5 = 1.25, so 800 ms; place: 0.25 × 0.5 × 800 = 100 ms later.
    const rolled = rollGesture(TAP, { variance: { position: 0.25, speed: 0.5 } }, always(0.75));
    expect(rolled).toEqual({ kind: 'tap', durationMs: 800, targetMs: 580, toleranceMs: 100 });
  });

  it('keeps the whole zone inside the bar', () => {
    const variance = { position: 1, speed: 0 };
    expect(rollGesture(TAP, { variance }, always(0.9999))).toMatchObject({ targetMs: 900 });
    expect(rollGesture(TAP, { variance }, always(0))).toMatchObject({ targetMs: 100 });
  });
});

describe('rollGesture, hold', () => {
  it('gives the bar its length, a third more than the longest hold', () => {
    expect(rollGesture(HOLD, {}, always(0.3))).toEqual({ ...HOLD, barMs: 1040 });
  });

  it('moves the window along the bar, its width kept', () => {
    // Bar of 1040 ms; the window moves 0.1 × 0.5 × 1040 = 52 ms later.
    const rolled = rollGesture(HOLD, { variance: { position: 0.1, speed: 0 } }, always(0.75));
    expect(rolled).toEqual({ kind: 'hold', minMs: 552, maxMs: 852, timeoutMs: 2000, barMs: 1040 });
  });

  it('fills the bar faster with the tempo, the window as wide and the timeout kept', () => {
    expect(rollGesture(HOLD, { tempo: 1.3 }, always(0.3))).toEqual({
      kind: 'hold',
      minMs: 350,
      maxMs: 650,
      timeoutMs: 2000,
      barMs: 800,
    });
  });

  it('keeps the window on the bar, and longer than a tap carried from the menu', () => {
    const variance = { position: 1, speed: 0 };
    expect(rollGesture(HOLD, { variance }, always(0.9999))).toMatchObject({
      minMs: 740,
      maxMs: 1040,
    });
    expect(rollGesture(HOLD, { variance }, always(0))).toMatchObject({
      minMs: CARRY_GRACE_MS,
      maxMs: CARRY_GRACE_MS + 300,
    });
  });
});

describe('rollGesture, a bar too short for its zone', () => {
  it('still keeps a hold longer than a tap carried from the menu', () => {
    const wide: HoldGesture = { kind: 'hold', minMs: 300, maxMs: 800, timeoutMs: 2000 };
    expect(rollGesture(wide, { tempo: 2.5 }, always(0.3))).toMatchObject({
      minMs: CARRY_GRACE_MS,
    });
  });
});

describe('rollGesture, seeded', () => {
  const variance = { position: 0.2, speed: 0.2 };

  it('gives the same gesture for the same seed', () => {
    const one = rollGesture(TAP, { variance, tempo: 1.1 }, seeded(42));
    const two = rollGesture(TAP, { variance, tempo: 1.1 }, seeded(42));
    expect(one).toEqual(two);
  });

  it('changes the gesture from one seed to another', () => {
    const targets = new Set(
      [1, 2, 3, 4, 5].map((seed) => {
        const rolled = rollGesture(TAP, { variance }, seeded(seed));
        return rolled.kind === 'tap' ? rolled.targetMs : null;
      }),
    );
    expect(targets.size).toBeGreaterThan(1);
  });

  /** Plays the edges at `fps`, each seen at the end of the frame it came in. */
  function play(def: GestureDef, fps: number, edges: readonly GestureEdge[]): GestureRun {
    const run = new GestureRun(def);
    for (let end = 0; run.result === null && end < 5000;) {
      const start = end;
      end += 1000 / fps;
      run.update(
        end,
        edges.filter((e) => e.atMs > start && e.atMs <= end),
      );
    }
    return run;
  }

  it.each([1, 7, 99])('judges the same at 30, 60 and 120 fps, for seed %i', (seed) => {
    for (const base of [TAP, HOLD]) {
      const def = rollGesture(base, { variance, tempo: 0.9 }, seeded(seed));
      const tries: GestureEdge[][] =
        def.kind === 'tap'
          ? [def.targetMs, def.targetMs + def.toleranceMs + 15].map((at) => [
              { kind: 'press', atMs: at },
            ])
          : [def.minMs + 20, def.maxMs + 20].map((held) => [
              { kind: 'press', atMs: 100 },
              { kind: 'release', atMs: 100 + held },
            ]);
      const results = tries.map((edges) =>
        [30, 60, 120].map((fps) => play(def, fps, edges).result),
      );
      expect(results).toEqual([
        ['success', 'success', 'success'],
        ['miss', 'miss', 'miss'],
      ]);
    }
  });
});
