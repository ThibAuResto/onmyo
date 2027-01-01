import { describe, expect, it } from 'vitest';
import atlas from '../../../data/maps/scenery.json';
import { TILE } from '../scale';
import { layOut, type Plan } from './scenery';

const LOOK = { radius: 96, color: 0xff9a3c, intensity: 1 };
const lay = (rows: readonly string[], props: Plan['props'] = []) =>
  layOut({ rows, props }, atlas, LOOK);

describe('layOut', () => {
  it('blocks what the ground blocks, and outside the map', () => {
    const { blocks } = lay(['.:=', '#~s', 'WmH']);
    expect([0, 1, 2].map((x) => blocks(x, 0))).toEqual([false, false, false]);
    expect([0, 1, 2].map((x) => blocks(x, 1))).toEqual([true, true, true]);
    expect([0, 1, 2].map((x) => blocks(x, 2))).toEqual([true, false, false]);
    expect(blocks(-1, 0)).toBe(true);
    expect(blocks(3, 0)).toBe(true);
  });

  it('blocks the foot of what stands there, its passage aside', () => {
    const { blocks } = lay([':::', ':::'], [['torii', 0, 1]]);
    expect([0, 1, 2].map((x) => blocks(x, 1))).toEqual([true, false, true]);
    expect(blocks(1, 0)).toBe(false);
  });

  it('lets one walk on the bed of the sea where the drought has bared it, and only then', () => {
    const plan: Plan = { rows: ['QH', 'sH', 'ss', 'ss'], props: [], dried: [1, 2] };
    const rowsOpen = (season: 'summer' | 'drought'): boolean[] =>
      [0, 1, 2, 3].map((y) => !layOut(plan, atlas, LOOK, season).blocks(0, y));
    expect(rowsOpen('summer')).toEqual([false, false, false, false]);
    expect(rowsOpen('drought')).toEqual([false, true, true, false]);
  });

  it('leaves the boat where the bottom stopped it, once the sea has dried', () => {
    const rows = ['ssssss', 'ssssss', 'ssssss'];
    const plan: Plan = { rows, props: [['boat', 0, 0]], dried: [0, 2], aground: ['boat', 2, 2] };
    const foot = (season: 'summer' | 'drought'): number[] =>
      layOut(plan, atlas, LOOK, season).placed.map((p) => (p.y + p.height) / TILE);
    expect(foot('summer')).toEqual([1]);
    expect(foot('drought')).toEqual([3]);
  });

  it('puts a drawing on its foot, behind whoever stands on that row', () => {
    const { placed } = lay(['::::', '::::', '::::'], [['rock', 1, 2]]);
    const [rock] = placed;
    expect(rock?.x).toBe(2 * TILE - 32);
    expect((rock?.y ?? 0) + (rock?.height ?? 0)).toBe(3 * TILE);
    expect(rock?.depth).toBeLessThan(2.5 * TILE);
    expect(rock?.depth).toBeGreaterThan(1.5 * TILE);
  });

  it('knows the tiles a tall thing hides', () => {
    const { hides } = lay([':::', ':::', ':::', ':::'], [['sakura', 1, 3]]);
    expect(hides(1, 2)).toBe(true);
    expect(hides(1, 0)).toBe(false);
    expect(hides(1, 3)).toBe(false);
  });

  it('lights what burns, over its foot', () => {
    const { lights, placed } = lay(['::', '::'], [['campfire', 0, 1]]);
    expect(lights).toEqual([{ ...LOOK, x: TILE, y: 2 * TILE - 24 }]);
    const [fire] = placed;
    if (fire?.fire == null) throw new Error('no fire');
    expect(fire.fire.x).toBeGreaterThan(fire.x);
    expect(fire.fire.x).toBeLessThan(fire.x + fire.width);
    expect(fire.fire.y).toBeLessThan(fire.y + fire.height);
  });

  it('refuses a plan it cannot read', () => {
    expect(() => lay(['..', '.'])).toThrow(/wide/);
    expect(() => lay(['?'])).toThrow(/Unknown letter/);
  });
});
