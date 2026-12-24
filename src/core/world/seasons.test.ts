import { describe, expect, it } from 'vitest';
import atlas from '../../../data/maps/scenery.json';
import { PLANS } from '../../../data/maps/plans';
import { ZONES, type ZoneKey } from '../../../data/maps/zones';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import { groundOf, SEASON_LOOKS, SEASON_ZONES, seasonOf } from '../../../data/seasons';
import { layOut } from './scenery';

const OUTDOORS = (Object.keys(ZONES) as ZoneKey[]).filter((zone) => ZONES[zone].outdoors);

describe('the season of a school year (#292)', () => {
  it('is spring in year 1, autumn in year 2, and the look of the maps after', () => {
    expect([1, 2, 7].map(seasonOf)).toEqual(['spring', 'autumn', 'spring']);
  });

  it('changes the ground of every zone under the sky, and only theirs', () => {
    expect([...SEASON_ZONES].sort()).toEqual([...OUTDOORS].sort());
    expect(groundOf('outdoor', 'spring')).toBe('ground-outdoor');
    expect(groundOf('outdoor', 'autumn')).toBe('ground-outdoor-autumn');
    expect(groundOf('house', 'autumn')).toBe('ground-house');
  });

  it('has a drawing for every look', () => {
    for (const looks of Object.values(SEASON_LOOKS))
      for (const drawing of Object.values(looks).flat()) expect(atlas).toHaveProperty(drawing);
  });

  it.each(SEASON_ZONES)('%s keeps its ways, its lights and its places to hide', (zone) => {
    const [spring, autumn] = (['spring', 'autumn'] as const).map((season) =>
      layOut(PLANS[zone], atlas, LANTERN_DEFAULTS, season),
    );
    if (spring === undefined || autumn === undefined) throw new Error('no scenery');
    expect(autumn.lights).toEqual(spring.lights);
    expect(autumn.placed.map((p) => p.frame)).not.toEqual(spring.placed.map((p) => p.frame));
    for (let y = 0; y < spring.height; y++)
      for (let x = 0; x < spring.width; x++) {
        expect(autumn.blocks(x, y)).toBe(spring.blocks(x, y));
        // A wider tree would hide someone the spring shows.
        if (!spring.hides(x, y) && !spring.blocks(x, y))
          expect(autumn.hides(x, y), `${x},${y}`).toBe(false);
      }
  });
});
