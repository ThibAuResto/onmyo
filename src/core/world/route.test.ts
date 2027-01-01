import { describe, expect, it } from 'vitest';
import { doorsTo, wayTo } from './route';

/** `#` blocks, `@` is the start, digits are ends. */
function walk(...rows: string[]): string | null {
  const at = (wanted: RegExp) =>
    rows.flatMap((row, y) => [...row].flatMap((c, x) => (wanted.test(c) ? [{ x, y }] : [])));
  const [start] = at(/@/);
  if (start === undefined) throw new Error('No start');
  const way = wayTo(start, at(/\d/), (x, y) => (rows[y]?.[x] ?? '#') === '#');
  return way?.map(({ x, y }) => `${x}${y}`).join(' ') ?? null;
}

describe('the way to somewhere (#592)', () => {
  it('goes round what is in the way', () => {
    expect(walk('@#1', '...')).toBe('00 01 11 21 20');
  });

  it('goes to the nearest', () => {
    expect(walk('1...@.2')).toBe('40 50 60');
  });

  it('goes straight on, and turns as little as it can', () => {
    expect(walk('@..', '...', '..1')).toBe('00 01 02 12 22');
  });

  it('is nothing where nobody can walk, and no step once there', () => {
    expect(walk('@#1')).toBeNull();
    expect(wayTo({ x: 0, y: 0 }, [{ x: 0, y: 0 }], () => true)).toEqual([{ x: 0, y: 0 }]);
  });

  it('goes up to someone who stands in the way of everyone', () => {
    const blocks = (x: number, y: number) => y !== 0 || x < 0 || x >= 2;
    expect(wayTo({ x: 0, y: 0 }, [{ x: 2, y: 0 }], blocks)).toHaveLength(3);
  });
});

describe('how many doors away a zone is', () => {
  const ways = [
    { zone: 'room', to: 'hall' },
    { zone: 'hall', to: 'yard' },
    { zone: 'yard', to: 'hall' },
    { zone: 'cave', to: 'room' },
  ];

  it('counts the doors, the way they open', () => {
    expect([...doorsTo(['yard'], ways)]).toEqual([
      ['yard', 0],
      ['hall', 1],
      ['room', 2],
      ['cave', 3],
    ]);
  });

  it('leaves out a zone no door leads on from', () => {
    expect(doorsTo(['cave'], ways).has('yard')).toBe(false);
  });
});
