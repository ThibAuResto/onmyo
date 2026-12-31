import { describe, expect, it } from 'vitest';
import type { CaptureMethod } from '../combat/model';
import {
  dawn,
  dusk,
  fallen,
  falls,
  mayWatch,
  NO_VIGIL,
  placed,
  POST_IDS,
  spent,
  watching,
} from './vigil';

const all = (method: CaptureMethod) => () => method;

describe('the posts of a vigil (docs/year-6.md)', () => {
  it('has a creature at one post only', () => {
    const first = placed(NO_VIGIL, 'gate', 2);
    const moved = placed(first, 'strand', 2);
    expect(moved.posts).toEqual({ gate: null, wall: null, strand: 2 });
    const two = placed(moved, 'gate', 0);
    expect(watching(two)).toEqual([0, 2]);
    // From post to post, the two change places (#537).
    expect(placed(two, 'gate', 2).posts).toEqual({ gate: 2, wall: null, strand: 0 });
    expect(watching(placed(moved, 'strand', null))).toEqual([]);
  });

  it('lets whoever acted rest the next day, then stand again', () => {
    const night = spent(placed(NO_VIGIL, 'wall', 1), 1);
    expect(spent(night, 1)).toBe(night);
    const day = dawn(night);
    expect(watching(day)).toEqual([]);
    expect(mayWatch(day, 1)).toBe(false);
    expect(() => placed(day, 'gate', 1)).toThrow();
    expect(mayWatch(dusk(day), 1)).toBe(true);
  });

  it('bound, does not leave its post, and is of no help to the next', () => {
    const vigil = placed(NO_VIGIL, 'gate', 0);
    expect(falls(vigil, 'gate', all('bind'))).toEqual({ how: 'stays', who: 0 });
    expect(falls(vigil, 'wall', all('bind'))).toEqual({ how: 'gives' });
  });

  it('tamed, runs to the post next to its own, once a night', () => {
    const vigil = placed(NO_VIGIL, 'wall', 0);
    for (const post of ['gate', 'strand'] as const)
      expect(falls(vigil, post, all('tame'))).toEqual({ how: 'comes', who: 0 });
    // Not to its own: it has fought there already.
    expect(falls(vigil, 'wall', all('tame'))).toEqual({ how: 'gives' });
    expect(falls(placed(NO_VIGIL, 'gate', 0), 'strand', all('tame'))).toEqual({ how: 'gives' });
    const after = fallen(vigil, falls(vigil, 'gate', all('tame')));
    expect(after).toMatchObject({ tired: [0], lost: 0 });
    expect(falls(after, 'strand', all('tame'))).toEqual({ how: 'gives' });
  });

  it('counts the posts that gave, and nothing else is lost', () => {
    const vigil = POST_IDS.reduce((v, post) => fallen(v, falls(v, post, all('tame'))), NO_VIGIL);
    expect(vigil).toEqual({ ...NO_VIGIL, lost: 3 });
  });
});
