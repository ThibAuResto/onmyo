import { describe, expect, it } from 'vitest';
import { FRAGMENTS } from '../../../data/fragments';
import { Assembly } from './assembly';

const table = () => new Assembly(FRAGMENTS.hand, FRAGMENTS.truth);

describe('the five fragments (docs/year-5.md, step 6)', () => {
  it('each have one place in the story', () => {
    expect(FRAGMENTS.truth.map(({ fragment }) => fragment).sort()).toEqual(
      [...FRAGMENTS.hand].sort(),
    );
    expect(FRAGMENTS.truth.map(({ fragment }) => fragment)).not.toEqual(FRAGMENTS.hand);
  });

  it('go round under the cursor', () => {
    const on = table();
    on.move(-1);
    expect(on.cursor).toBe(4);
    on.move(1);
    expect(on.cursor).toBe(0);
  });

  it('lose nothing to a mistake', () => {
    const on = table();
    expect(on.line?.fragment).toBe('stone');
    for (let i = 0; i < 20; i++) expect(on.lay()).toBe(false);
    expect(on.hand).toEqual(FRAGMENTS.hand);
    expect(on.placed).toBe(0);
  });

  it('make the whole sentence, whatever is tried on the way', () => {
    const on = table();
    for (let tries = 0; on.line !== null; tries++) {
      expect(tries).toBeLessThan(25);
      if (!on.lay()) on.move(1);
    }
    expect(on.hand).toEqual([]);
    expect(on.placed).toBe(5);
    on.move(1);
    expect(on.lay()).toBe(false);
  });
});
