import { describe, expect, it } from 'vitest';
import atlas from '../../../data/maps/scenery.json';
import { PLANS } from '../../../data/maps/plans';
import { ZONES, type ZoneKey } from '../../../data/maps/zones';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import {
  groundOf,
  ONE_SEASON,
  SEASON_LOOKS,
  SEASON_ZONES,
  WINTER_ZONES,
  zonesIn,
} from '../../../data/seasons';
import * as snow from '../art/scenery/snow';
import { Progress } from '../../progress/installProgress';
import { seasonNow } from '../../story/storyNow';
import { layOut } from './scenery';

const OUTDOORS = (Object.keys(ZONES) as ZoneKey[]).filter((zone) => ZONES[zone].outdoors);

describe('the season of a school year (#292)', () => {
  it('is spring in year 1, autumn, summer, winter in year 4, and the look of the maps after', () => {
    expect(
      [1, 2, 3, 4, 7].map((year) => {
        const progress = new Progress();
        while (progress.year < year) progress.nextYear();
        return seasonNow(progress);
      }),
    ).toEqual(['spring', 'autumn', 'summer', 'winter', 'spring']);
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

  it('draws something for all it brings: nothing is left invisible', () => {
    const drawings = [snow.bareTree(80, 84, 8), snow.tuft(), snow.drift(), snow.melted()];
    for (const { data } of [...drawings, snow.mistBank()])
      expect(data.some((v, i) => i % 4 === 3 && v > 0)).toBe(true);
  });

  it('snows first on the courtyard and the shrine; elsewhere autumn lasts (#305)', () => {
    const kept = (zone: ZoneKey): string => ONE_SEASON[zone] ?? 'autumn';
    for (const zone of SEASON_ZONES) {
      const first = zone === 'outdoor' || zone === 'shrine' ? 'winter' : kept(zone);
      expect(groundOf(zone, 'firstSnow')).toBe(`ground-${zone}-${first}`);
      // The winter of year 4 goes further (#386).
      const winter = WINTER_ZONES.includes(zone) ? 'winter' : kept(zone);
      expect(groundOf(zone, 'winter')).toBe(`ground-${zone}-${winter}`);
    }
    expect(groundOf('house', 'winter')).toBe('ground-house');
  });

  it.each([
    ...zonesIn('summer').map((zone) => [zone, 'summer'] as const),
    ...zonesIn('autumn').map((zone) => [zone, 'autumn'] as const),
    ...zonesIn('winter').map((zone) => [zone, 'winter'] as const),
  ])('%s keeps its ways, its lights and its places to hide in %s', (zone, season) => {
    const [spring, autumn] = (['spring', season] as const).map((s) =>
      layOut(PLANS[zone], atlas, LANTERN_DEFAULTS, s),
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
