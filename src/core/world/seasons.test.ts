import { describe, expect, it } from 'vitest';
import atlas from '../../../data/maps/scenery.json';
import { PLANS } from '../../../data/maps/plans';
import { ZONES, type ZoneKey } from '../../../data/maps/zones';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import {
  DRY_ZONES,
  isDry,
  groundOf,
  ONE_SEASON,
  SEASON_LOOKS,
  SEASON_ZONES,
  WINTER_ZONES,
  zonesIn,
} from '../../../data/seasons';
import * as snow from '../art/scenery/snow';
import { Progress } from '../../progress/installProgress';
import { HOUSE_IDS } from '../../../data/houses';
import { lanternsOut, layZone } from '../../story/layZone';
import { seasonNow, skyHour } from '../../story/storyNow';
import { DRIFTS } from '../../../data/air';
import { layOut } from './scenery';

const OUTDOORS = (Object.keys(ZONES) as ZoneKey[]).filter((zone) => ZONES[zone].outdoors);

describe('the season of a school year (#292)', () => {
  it('is spring in year 1, autumn, summer, winter in year 4, and dry from year 6 on', () => {
    expect(
      [1, 2, 3, 4, 6, 7].map((year) => {
        const progress = new Progress();
        while (progress.year < year) progress.nextYear();
        return seasonNow(progress);
      }),
    ).toEqual(['spring', 'autumn', 'summer', 'winter', 'drought', 'heldAutumn']);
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
      // Spring is the ground as the plan draws it.
      const file = (season: string): string =>
        season === 'spring' ? `ground-${zone}` : `ground-${zone}-${season}`;
      expect(groundOf(zone, 'firstSnow')).toBe(file(first));
      // The winter of year 4 goes further (#386).
      const winter = WINTER_ZONES.includes(zone) ? 'winter' : kept(zone);
      expect(groundOf(zone, 'winter')).toBe(file(winter));
    }
    expect(groundOf('house', 'winter')).toBe('ground-house');
  });

  it('opens the coast and its village in both springs of year 5 (#448)', () => {
    for (const zone of ['coast', 'village'] as const) {
      expect(groundOf(zone, 'spring')).toBe(`ground-${zone}`);
      expect(groundOf(zone, 'lateSpring')).toBe(`ground-${zone}-lateSpring`);
      expect(groundOf(zone, 'summer')).toBe(`ground-${zone}-summer`);
    }
    expect(groundOf('pass', 'lateSpring')).toBe('ground-pass-winter');
  });

  it('dries up in year 6, but for the snow of the pass and the old hearth (#496)', () => {
    for (const zone of DRY_ZONES) expect(groundOf(zone, 'drought')).toBe(`ground-${zone}-drought`);
    expect(groundOf('pass', 'drought')).toBe('ground-pass-winter');
    expect(groundOf('hearth', 'drought')).toBe('ground-hearth-autumn');
    expect(groundOf('house', 'drought')).toBe('ground-house');
  });

  it('is colder still in year 7, where the rain has not come either (#546)', () => {
    for (const zone of DRY_ZONES)
      expect(groundOf(zone, 'heldAutumn')).toBe(`ground-${zone}-heldAutumn`);
    expect(groundOf('seabed', 'heldAutumn')).toBe(groundOf('seabed', 'drought'));
    expect(groundOf('pass', 'heldAutumn')).toBe('ground-pass-winter');
    // Not one leaf comes down: nothing drifts.
    expect(DRIFTS.heldAutumn).toBeUndefined();
    expect(DRIFTS.autumn).toBeDefined();
  });

  it('turns once the guardian has died: the season, the hours, the lanterns of a house (#448)', () => {
    const progress = new Progress();
    while (progress.year < 5) progress.nextYear();
    const lit = (zone: ZoneKey): number => layZone(zone, progress).lights.length;
    const placed = layZone('shrine', progress).placed.length;
    const before = { outdoor: lit('outdoor'), shrine: lit('shrine'), port: lit('port') };
    expect(skyHour(19, progress)).toBe(19);
    expect(lanternsOut('shrine', progress).size).toBe(0);
    progress.live('y5GuardianGone');
    expect(seasonNow(progress)).toBe('lateSpring');
    expect(skyHour(19, progress)).toBeGreaterThan(19);
    // Of no house yet: nobody's guardian, so nobody's lanterns.
    expect(lanternsOut('shrine', progress).size).toBe(0);
    const out = HOUSE_IDS.map((house) => {
      const mine = new Progress();
      while (mine.year < 5) mine.nextYear();
      mine.join(house);
      mine.live('y5GuardianGone');
      const scenery = layZone('shrine', mine);
      // They still stand there.
      expect(scenery.placed.length).toBe(placed);
      expect(scenery.lights.length).toBe(before.shrine - lanternsOut('shrine', mine).size);
      expect(layZone('outdoor', mine).lights.length).toBeLessThan(before.outdoor);
      expect(layZone('port', mine).lights.length).toBe(before.port);
      return [...lanternsOut('shrine', mine)].join(' ');
    });
    // Three houses, three rivals: never the same lanterns.
    expect(new Set(out).size).toBe(HOUSE_IDS.length);
  });

  it.each([
    ...zonesIn('lateSpring').map((zone) => [zone, 'lateSpring'] as const),
    ...zonesIn('summer').map((zone) => [zone, 'summer'] as const),
    ...zonesIn('autumn').map((zone) => [zone, 'autumn'] as const),
    ...zonesIn('drought').map((zone) => [zone, 'drought'] as const),
    ...zonesIn('heldAutumn').map((zone) => [zone, 'heldAutumn'] as const),
    ...zonesIn('winter').map((zone) => [zone, 'winter'] as const),
  ])('%s keeps its ways, its lights and its places to hide in %s', (zone, season) => {
    const [spring, autumn] = (['spring', season] as const).map((s) =>
      layOut(PLANS[zone], atlas, LANTERN_DEFAULTS, s),
    );
    if (spring === undefined || autumn === undefined) throw new Error('no scenery');
    expect(autumn.lights).toEqual(spring.lights);
    // The bottom of the sea has one season only: nothing there to change.
    if (zone !== 'seabed')
      expect(autumn.placed.map((p) => p.frame)).not.toEqual(spring.placed.map((p) => p.frame));
    for (let y = 0; y < spring.height; y++)
      for (let x = 0; x < spring.width; x++) {
        // The drought bares the bed of the sea; nothing else opens, and nothing shuts.
        const [bare, last] = (isDry(season) ? PLANS[zone].dried : undefined) ?? [1, 0];
        const water = ['sea', 'surf'].includes(spring.terrain(x, y));
        const mud = water && y >= bare && y <= last;
        if (!mud) expect(autumn.blocks(x, y)).toBe(spring.blocks(x, y));
        // A wider tree would hide someone the spring shows.
        if (!spring.hides(x, y) && !spring.blocks(x, y))
          expect(autumn.hides(x, y), `${x},${y}`).toBe(false);
      }
  });
});
