import { describe, expect, it } from 'vitest';
import { allyOf, climaxFoe, CLIMAXES, type ClimaxId } from '../../../data/climax';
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

/** Share of 200 nights a climax's creature is soothed or repelled, and how many are down, by share of landed gestures. */
function night(
  climax: ClimaxId,
  house: HouseId,
  method: 'tame' | 'bind',
  skill: number,
  mates: readonly SpeciesId[],
) {
  const { species, rules } = CLIMAXES[climax];
  const lent = allyOf(climax);
  const ally =
    lent === null
      ? []
      : duelists(DUELS[lent], duelTeam(house, DUELS[lent].team, HOUSE_TYPES, TYPE_CHART, shikiOf));
  const random = seeded(11);
  const gesture = () => (random() < skill ? 'success' : 'miss');
  let [won, down] = [0, 0];
  for (let n = 0; n < 200; n++) {
    const team = [...[shikiOf(house), ...mates].map((id) => SPECIES[id]), ...ally];
    expect(team.length).toBeLessThanOrEqual(TEAM_SIZE);
    const battle = new Battle({
      team,
      opponent: { kind: 'story', species: climaxFoe(climax), id: species, rules },
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      year: CLIMAXES[climax].year,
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
      const full = night('year2', house, method, 0.5, MATES);
      expect(full.over, method).toBeGreaterThan(0.9);
      // A real fight all the same: not everyone is still up.
      if (method === 'bind') expect(full.down).toBeGreaterThan(1);
      // The shiki and Ren's alone still have a fair chance.
      expect(night('year2', house, method, 0.6, []).over, method).toBeGreaterThan(0.5);
    }
  });
});

describe('Shinro, with nobody beside the player (#359)', () => {
  it.each(HOUSE_IDS)('is put back to sleep or shut by %s', (house) => {
    for (const method of ['tame', 'bind'] as const) {
      const full = night('year3', house, method, 0.5, ['tadoro', 'teruga', 'hamatsu']);
      expect(full.over, method).toBeGreaterThan(0.9);
      expect(full.down, method).toBeGreaterThan(0.5);
      // Whoever caught little since year 1 still gets through, after a try or two.
      const weak = night('year3', house, method, 0.6, ['hayute', 'iwabe', 'tadoro']);
      expect(weak.over, method).toBeGreaterThan(0.5);
    }
  });
});

describe('Yurazu, under the ice (#395)', () => {
  it.each(HOUSE_IDS)('is calmed or nailed down by %s', (house) => {
    for (const method of ['tame', 'bind'] as const) {
      const full = night('year4', house, method, 0.5, ['taruhi', 'okuro', 'hamatsu']);
      expect(full.over, method).toBeGreaterThan(0.9);
      expect(full.down, method).toBeGreaterThan(0.5);
      // One creature of the mountain, and whoever was there since year 1.
      const weak = night('year4', house, method, 0.6, ['hayute', 'iwabe', 'yudaki']);
      expect(weak.over, method).toBeGreaterThan(0.5);
    }
  });
});
