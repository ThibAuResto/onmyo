import { describe, expect, it } from 'vitest';
import { SLIP } from '../../../data/slip';
import { SPEED } from '../../../data/gait';
import { crowdFrame, facingFrame } from './crowd';
import { Slip, type Heads } from './slip';

const FRAME = 1000 / 60;

/** The time spent in each state over that many ms. */
function spent(slip: Slip, ms: number): Record<Heads, number> {
  const times = { away: 0, turning: 0, watching: 0 };
  for (let t = 0; t < ms; t += FRAME) {
    times[slip.heads] += FRAME;
    slip.update(FRAME);
  }
  return times;
}

describe('to pass between the ranks (#499)', () => {
  it('has the heads look away, turn, then look, over and over', () => {
    const slip = new Slip(SLIP);
    expect(slip.heads).toBe('away');
    expect(slip.turned).toBe(0);
    const round = SLIP.awayMs + SLIP.turnMs + SLIP.watchMs;
    const times = spent(slip, round * 3);
    expect(times.away / 3).toBeCloseTo(SLIP.awayMs, -2);
    expect(times.watching / 3).toBeCloseTo(SLIP.watchMs, -2);
  });

  it('gives far longer to walk under Yodomi, and not a moment more of being watched', () => {
    const plain = spent(new Slip(SLIP), 6000);
    const slowed = new Slip(SLIP);
    slowed.slow();
    const times = spent(slowed, 6000);
    expect(times.away + times.turning).toBeGreaterThan((plain.away + plain.turning) * 1.3);
    // Long enough to walk well over half of the way at once.
    const lane = 12;
    expect((SLIP.awayMs / 1000) * SLIP.slowness * SPEED.walk).toBeGreaterThan(lane / 2);
  });

  it('wears off, rests, then may be cast again', () => {
    const slip = new Slip(SLIP);
    slip.slow();
    expect(slip.maySlow).toBe(false);
    spent(slip, SLIP.slowMs + FRAME * 2);
    expect(slip.slowed).toBe(false);
    expect(slip.maySlow).toBe(false);
    spent(slip, SLIP.restMs + FRAME * 2);
    expect(slip.maySlow).toBe(true);
  });

  it('is kinder each time one is seen, up to a point', () => {
    const away = (seen: number): number => {
      const slip = new Slip(SLIP, seen);
      let ms = 0;
      for (; slip.heads === 'away'; ms += FRAME) slip.update(FRAME);
      return ms;
    };
    expect(away(2)).toBeGreaterThan(away(0));
    expect(away(50)).toBeLessThanOrEqual(SLIP.awayMs * (1 + SLIP.kindest) + FRAME * 2);
  });

  it('turns the head of the same one, in the same pose', () => {
    expect(facingFrame(crowdFrame(3, 'left', 5), 'up')).toBe(crowdFrame(3, 'up', 5));
  });
});
