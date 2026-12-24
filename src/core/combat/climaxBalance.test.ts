import { describe, expect, it } from 'vitest';
import { allyOf, CLIMAXES } from '../../../data/climax';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import {
  ATTACKS,
  COMBAT_RULES,
  SPECIES,
  TEAM_SIZE,
  type SpeciesId,
} from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { DUELS, duelists } from '../../../data/duels';
import { HOUSE_IDS, HOUSE_TYPES, shikiOf, type HouseId } from '../../../data/houses';
import { seeded } from '../../testing/random';
import { duelTeam } from '../ceremony/ceremony';
import { Battle } from './Battle';

/** Beside the shiki, two of the year; Ren's shiki takes the last place. */
const MATES = ['teruga', 'hayute'] as const;

/** Share of 200 nights the wolf is soothed or repelled, and how many are down, by share of landed gestures. */
function night(
  house: HouseId,
  method: 'tame' | 'bind',
  skill: number,
  mates: readonly SpeciesId[],
) {
  const { species, rules } = CLIMAXES.year2;
  const lent = allyOf('year2');
  if (lent === null) throw new Error('Nobody lends a shiki');
  const ally = duelTeam(house, DUELS[lent].team, HOUSE_TYPES, TYPE_CHART, shikiOf);
  const random = seeded(11);
  const gesture = () => (random() < skill ? 'success' : 'miss');
  let [won, down] = [0, 0];
  for (let n = 0; n < 200; n++) {
    const team = [
      ...[shikiOf(house), ...mates].map((id) => SPECIES[id]),
      ...duelists(DUELS[lent], ally),
    ];
    expect(team.length).toBeLessThanOrEqual(TEAM_SIZE);
    const battle = new Battle({
      team,
      opponent: { kind: 'story', species: SPECIES[species], id: species, rules },
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      year: 2,
      random,
    });
    const phase = () => battle.phase;
    while (!['soothed', 'repelled', 'lost'].includes(phase())) {
      if (phase() === 'choose') {
        // Tamed as it is, bound once weak: what each spell asks for.
        const weak = battle.foe.hp <= rules.bind.maxHpShare * battle.foe.species.hp;
        if (method === 'tame' || weak) battle.cast(method, gesture());
        else {
          const powers = battle.playerAttacks.map((attack) => attack.power);
          battle.choose(powers.indexOf(Math.max(...powers)));
          battle.resolveAttack(gesture());
        }
      } else if (phase() === 'defend') battle.resolveDefense(gesture());
      else battle.sendIn(battle.team.findIndex((_, i) => battle.maySwitchTo(i)));
      expect(battle.foe.hp).toBeGreaterThanOrEqual(1);
    }
    down += battle.team.filter((mate) => mate.hp === 0).length;
    if (phase() !== 'lost') won++;
  }
  return { over: won / 200, down: down / 200 };
}

describe('the wolf of year 2 (#302)', () => {
  it.each(HOUSE_IDS)('is soothed or repelled by %s, whoever they caught this year', (house) => {
    for (const method of ['tame', 'bind'] as const) {
      const full = night(house, method, 0.5, MATES);
      expect(full.over, method).toBeGreaterThan(0.9);
      // A real fight all the same: not everyone is still up.
      if (method === 'bind') expect(full.down).toBeGreaterThan(1);
      // The shiki and Ren's alone still have a fair chance.
      expect(night(house, method, 0.6, []).over, method).toBeGreaterThan(0.5);
    }
  });
});
