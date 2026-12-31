import { describe, expect, it } from 'vitest';
import { YIELDS_AT } from '../../../data/climax';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import { ATTACKS, COMBAT_RULES, SPECIES, type SpeciesId } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { HOUSE_IDS, shikiOf, type HouseId } from '../../../data/houses';
import { assailant, NIGHTS, POSTS, type NightDef } from '../../../data/vigil';
import { seeded } from '../../testing/random';
import type { PostId } from '../vigil/vigil';
import { Battle, type Watcher } from './Battle';

/** Share of 200 fights won at a post, by share of landed gestures. */
function held(
  assault: NightDef,
  house: HouseId,
  skill: number,
  mates: readonly SpeciesId[],
  watcher: Watcher,
  lost = 0,
): number {
  const random = seeded(23);
  const gesture = () => (random() < skill ? 'success' : 'miss');
  let won = 0;
  for (let n = 0; n < 200; n++) {
    const battle = new Battle({
      team: [shikiOf(house), ...mates].map((id) => SPECIES[id]),
      opponent: {
        kind: 'boss',
        species: assailant(assault, mates.length + 1, lost),
        id: assault.kind,
        yieldsAt: YIELDS_AT,
      },
      watcher,
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      year: 6,
      random,
    });
    const phase = () => battle.phase;
    if (watcher.method === 'bind') battle.order();
    while (!['yielded', 'lost'].includes(phase())) {
      if (phase() === 'choose') {
        const powers = battle.playerAttacks.map((attack) => attack.power);
        battle.choose(powers.indexOf(Math.max(...powers)));
        battle.resolveAttack(gesture());
      } else if (phase() === 'defend') battle.resolveDefense(gesture());
      else battle.sendIn(battle.team.findIndex((_, i) => battle.maySwitchTo(i)));
    }
    if (phase() === 'yielded') won++;
  }
  return won / 200;
}

const FULL = ['oboroga', 'okuro', 'hamatsu'] as const;

const FIGHTS = NIGHTS.flatMap((night, i) =>
  (Object.entries(night) as [PostId, NightDef][]).map(
    ([post, assault]) => [i + 1, post, assault] as const,
  ),
);

describe.each(FIGHTS)('the fight of night %i at the post: %s', (_, post, assault) => {
  const { holder } = POSTS[post];
  const school = { species: SPECIES[holder.species], method: 'tame' } as const;

  it.each(HOUSE_IDS)('is mostly won by %s, by hand more than by numbers', (house) => {
    // One gesture in two, with a team of the year: mostly held, and still at worst after two bad nights.
    for (const method of ['tame', 'bind'] as const) {
      const watcher = { species: SPECIES.madeka, method };
      expect(held(assault, house, 0.5, FULL, watcher)).toBeGreaterThan(0.75);
    }
    expect(held(assault, house, 0.5, FULL, school, 6)).toBeGreaterThan(0.15);
    // Numbers alone do not hold it; the shiki alone may, in good hands, with someone of the school.
    expect(held(assault, house, 0, FULL, school)).toBeLessThan(0.3);
    expect(held(assault, house, 0.85, [], school)).toBeGreaterThan(0.85);
  });
});
