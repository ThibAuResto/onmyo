import { describe, expect, it } from 'vitest';
import { CROWD_KINDS, CROWD_SHEET, MARCH, PARTS } from '../../../data/crowds';
import { crowdSheet } from '../art/crowd';
import { TILE } from '../scale';
import { asideFor, crowdFrame, marchAt, ranksOn, rankTiles, type Standing } from './crowd';

const ROAD = { x: 4, y: 2, width: 6, height: 20 };
const march = (count: number, ms: number, facing: 'down' | 'left' = 'down'): Standing[] => {
  const into: { x: number; y: number; frame: number }[] = [];
  marchAt(ROAD, count, facing, ms, into);
  return into;
};

describe('the crowds of year 5 (#449)', () => {
  it('puts one of the ranks on every free tile, always the same', () => {
    const tiles = rankTiles([{ x: 1, y: 1, width: 3, height: 2 }], (x, y) => x !== 2 || y !== 1);
    expect(tiles).toHaveLength(5);
    expect(tiles).not.toContainEqual({ x: 2, y: 1 });
    const [first] = ranksOn(tiles, 'left');
    expect(first).toMatchObject({ x: 1.5 * TILE, y: 1.5 * TILE });
    expect(ranksOn(tiles, 'left')).toEqual(ranksOn(tiles, 'left'));
    // Bound, every one.
    const poses = CROWD_SHEET.walk + CROWD_SHEET.bound.length;
    for (const { frame } of ranksOn(tiles, 'left'))
      expect(frame % poses).toBeGreaterThanOrEqual(CROWD_SHEET.walk);
  });

  it('marches at one pace, all on the same foot, and keeps to the road', () => {
    const before = march(200, 0);
    const after = march(200, 1000);
    expect(before).toHaveLength(200);
    const poses = CROWD_SHEET.walk + CROWD_SHEET.bound.length;
    expect(new Set(after.map(({ frame }) => frame % poses)).size).toBe(1);
    const steps = after.map(({ y }, i) => y - (before[i]?.y ?? 0)).filter((d) => d > 0);
    // Those who went out by one end are back by the other.
    expect(steps.length).toBeGreaterThan(150);
    for (const step of steps) expect(Math.abs(step - MARCH.speed)).toBeLessThanOrEqual(1);
    for (const { x } of after) {
      expect(x).toBeGreaterThanOrEqual(ROAD.x * TILE);
      expect(x).toBeLessThanOrEqual((ROAD.x + ROAD.width) * TILE);
    }
    const west = march(50, 1000, 'left').map(({ x }, i) => x - (march(50, 0, 'left')[i]?.x ?? 0));
    expect(west.filter((d) => d < 0).length).toBeGreaterThan(35);
  });

  it('has a drawing for every frame it names', () => {
    const { width, data } = crowdSheet();
    const { size, ways, walk, bound } = CROWD_SHEET;
    const columns = width / size;
    const poses = walk + bound.length;
    for (const kind of CROWD_KINDS.keys())
      for (const way of ways)
        for (let pose = 0; pose < poses; pose++) {
          const frame = crowdFrame(kind, way, pose);
          const [left, top] = [(frame % columns) * size, Math.floor(frame / columns) * size];
          let filled = 0;
          for (let y = top; y < top + size; y++)
            for (let x = left; x < left + size; x++)
              if ((data[(y * width + x) * 4 + 3] ?? 0) > 0) filled++;
          expect(filled, `${CROWD_KINDS[kind] ?? ''} ${way} ${pose}`).toBeGreaterThan(120);
        }
  });
});

describe('those who step aside (#555)', () => {
  const by = { x: 320, y: 320 };

  it('leaves the way clear, to the side each is already on', () => {
    for (const facing of ['up', 'down'] as const) {
      expect(asideFor({ x: 330, y: 310 }, by, facing).x).toBeGreaterThan(15);
      expect(asideFor({ x: 310, y: 310 }, by, facing).x).toBeLessThan(-15);
      expect(asideFor({ x: 310, y: 310 }, by, facing).y).toBe(0);
    }
    expect(asideFor({ x: 310, y: 330 }, by, 'left').y).toBeGreaterThan(15);
  });

  it('never leaves one in the middle, and moves nobody far off', () => {
    expect(Math.abs(asideFor({ x: 320, y: 300 }, by, 'up').x)).toBeGreaterThan(15);
    expect(asideFor({ x: 320, y: 320 - PARTS.reach }, by, 'up')).toEqual({ x: 0, y: 0 });
    for (let d = 0; d < 80; d += 5) {
      const { x } = asideFor({ x: 320 + d, y: 320 }, by, 'up');
      expect(Math.abs(x)).toBeLessThanOrEqual(PARTS.aside);
    }
  });
});
