import { describe, expect, it } from 'vitest';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import { ATTACKS, COMBAT_RULES, SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { EXAMS } from '../../../data/exams';
import type { GestureResult } from './GestureRun';
import { Battle } from './Battle';

const exam = (year: 'year2' | 'year4'): Battle => {
  const { care, creatures, year: at } = EXAMS[year];
  return new Battle({
    team: [SPECIES.takoro, SPECIES.iwabe],
    opponent: {
      kind: 'story',
      species: SPECIES[creatures[0]],
      id: creatures[0],
      rules: care.rules,
      ...('hurtTo' in care ? { hurtTo: care.hurtTo } : {}),
    },
    attacks: ATTACKS,
    chart: TYPE_CHART,
    rules: COMBAT_RULES,
    capture: CAPTURE_RULES,
    year: at,
    random: () => 0.5,
  });
};

const castsToCalm = (battle: Battle, gesture: GestureResult): number => {
  for (let n = 1; ; n++) {
    battle.cast('tame', gesture);
    if (battle.phase === 'soothed') return n;
    battle.player.hp = battle.player.maxHp;
    battle.resolveDefense('miss');
  }
};

describe('the exams of care (#423)', () => {
  it.each(['year2', 'year4'] as const)('%s: takes two casts, three if none lands', (year) => {
    expect(castsToCalm(exam(year), 'success')).toBe(2);
    expect(castsToCalm(exam(year), 'miss')).toBe(3);
  });

  it('starts hurt, and is whole once it trusts', () => {
    const battle = exam('year2');
    expect(battle.foe.hp).toBeLessThan(battle.foe.maxHp / 2);
    castsToCalm(battle, 'success');
    expect(battle.foe.hp).toBe(battle.foe.maxHp);
    expect(battle.bond).toBeNull();
  });
});
