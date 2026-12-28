import { describe, expect, it } from 'vitest';
import {
  allyOf,
  CLIMAX_IDS,
  climaxFoe,
  CLIMAXES,
  YIELDS_AT,
  type ClimaxId,
} from '../../../data/climax';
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

/** Share of 200 nights a climax's creature gives in, and how many are down, by share of landed gestures. */
function night(climax: ClimaxId, house: HouseId, skill: number, mates: readonly SpeciesId[]) {
  const { species } = CLIMAXES[climax];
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
      opponent: { kind: 'boss', species: climaxFoe(climax), id: species, yieldsAt: YIELDS_AT },
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      year: CLIMAXES[climax].year,
      random,
    });
    const phase = () => battle.phase;
    while (!['yielded', 'lost'].includes(phase())) {
      if (phase() === 'choose') {
        const powers = battle.playerAttacks.map((attack) => attack.power);
        battle.choose(powers.indexOf(Math.max(...powers)));
        battle.resolveAttack(gesture());
      } else if (phase() === 'defend') battle.resolveDefense(gesture());
      else battle.sendIn(battle.team.findIndex((_, i) => battle.maySwitchTo(i)));
      expect(battle.foe.hp).toBeGreaterThanOrEqual(1);
    }
    down += battle.team.filter((mate) => mate.hp === 0).length;
    if (phase() !== 'lost') won++;
  }
  return { over: won / 200, down: down / 200 };
}

/** A team of the year, then one of whoever caught little: beside the shiki, and Ren's when lent. */
const TEAMS = {
  year1: { full: ['hayute', 'iwabe'], weak: ['hayute'] },
  year2: { full: MATES, weak: [] },
  year3: { full: ['tadoro', 'teruga', 'hamatsu'], weak: ['hayute', 'iwabe', 'tadoro'] },
  year4: { full: ['taruhi', 'okuro', 'hamatsu'], weak: ['hayute', 'iwabe', 'yudaki'] },
} as const satisfies Record<ClimaxId, Record<'full' | 'weak', readonly SpeciesId[]>>;

describe.each(CLIMAX_IDS)('the climax of %s', (id) => {
  it.each(HOUSE_IDS)('is won by %s, not without a fight', (house) => {
    const { full, weak } = TEAMS[id];
    const usual = night(id, house, 0.5, full);
    expect(usual.over).toBeGreaterThan(0.85);
    expect(usual.down).toBeGreaterThan(0.1);
    expect(night(id, house, 0.6, weak).over).toBeGreaterThan(0.5);
  });
});
