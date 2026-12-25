import { describe, expect, it } from 'vitest';
import { FEET, REVEAL, TRACES } from '../../../data/traces';
import { PLANS } from '../../../data/maps/plans';
import { SCENES } from '../../../data/story';
import { TILE } from '../scale';
import { inkReach, printShown, printsOf, reachedByInk, revealReady, turned } from './traces';

const MAPS = import.meta.glob<string>('../../../data/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** A scene may wait for Arawa on a place of its zone instead: the founder's screen (#396). */
const areasOf = (zone: string): string[] => {
  const map = JSON.parse(MAPS[`../../../data/maps/${zone}.tmj`] ?? '{"layers":[]}') as {
    layers: { name: string; objects?: { name: string }[] }[];
  };
  return map.layers.find(({ name }) => name === 'story')?.objects?.map(({ name }) => name) ?? [];
};

describe('the prints Arawa shows (#296)', () => {
  it('follow the way, one foot after the other, toes ahead', () => {
    const west = printsOf({
      foot: 'paw',
      path: [
        [10, 5],
        [6, 5],
      ],
    });
    expect(west.length).toBeGreaterThan(3);
    expect(new Set(west.map((p) => p.turn))).toEqual(new Set([3]));
    expect(new Set(west.map((p) => Math.sign(p.y - 5 * TILE)))).toEqual(new Set([1, -1]));
    for (const [i, p] of west.entries()) if (i > 0) expect(p.x).toBeLessThan(west[i - 1]?.x ?? 0);
  });

  it('keep their stride round a corner', () => {
    const { stride } = FEET.paw;
    const prints = printsOf({
      foot: 'paw',
      path: [
        [0, 0],
        [2, 0],
        [2, 3],
      ],
    });
    expect(prints).toHaveLength(Math.floor((5 * TILE - stride / 2) / stride) + 1);
  });

  it('show as the ink reaches them, stay, then fade', () => {
    const far = 4 * TILE;
    expect(printShown(0, far)).toBe(0);
    expect(printShown(REVEAL.runMs, far)).toBeGreaterThan(0.5);
    expect(printShown(REVEAL.runMs + REVEAL.holdMs, far)).toBeGreaterThan(0.5);
    const end = REVEAL.runMs + REVEAL.holdMs + REVEAL.fadeMs;
    expect(printShown(end, far)).toBe(0);
    expect(revealReady(end / 2)).toBe(0.5);
    expect(revealReady(end - 1)).toBeLessThan(1);
    expect(revealReady(end)).toBe(1);
    expect(inkReach(REVEAL.runMs)).toBe(REVEAL.reach * TILE);
  });

  it('never show out of reach', () => {
    expect(printShown(REVEAL.runMs, REVEAL.reach * TILE + 1)).toBe(0);
  });

  it('turn whole, toes first', () => {
    const size = { x: 5, y: 5 };
    expect(turned(2, 0, size, 0)).toEqual({ x: 0, y: -2 });
    expect(turned(2, 0, size, 1)).toMatchObject({ x: 2 });
    expect(turned(2, 0, size, 2)).toMatchObject({ y: 2 });
    expect(turned(2, 0, size, 3)).toMatchObject({ x: -2 });
  });

  it('are found as far as the ink runs, and no farther (#335)', () => {
    const reach = REVEAL.reach * TILE;
    expect(reachedByInk(reach)).toBe(true);
    expect(reachedByInk(reach + 1)).toBe(false);
  });

  it('lie on their map, and those of the garden all go west', () => {
    for (const { zone, path, name } of TRACES) {
      const { rows } = PLANS[zone];
      for (const [x, y] of path) {
        expect(x).toBeLessThan(rows[0]?.length ?? 0);
        expect(y).toBeLessThan(rows.length);
      }
      if (name === 'garden') expect(path.at(-1)?.[0]).toBeLessThan(path[0]?.[0] ?? 0);
    }
  });

  it('are there for every scene that waits for them', () => {
    for (const { revealed, zone, steps } of SCENES) {
      if (revealed === undefined) continue;
      for (const step of steps)
        expect(
          TRACES.some((t) => t.name === revealed && t.zone === zone && t.steps.includes(step)) ||
            areasOf(zone).includes(revealed),
        ).toBe(true);
    }
  });
});
