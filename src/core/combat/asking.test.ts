import { describe, expect, it } from 'vitest';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import { ATTACKS, COMBAT_RULES, SPECIES, type SpeciesId } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { YIELDS_AT } from '../../../data/climax';
import { HOUSE_IDS, shikiOf, type HouseId } from '../../../data/houses';
import { ASKING, MACHIYOI, machiyoiFor, QUESTIONS } from '../../../data/machiyoi';
import { seeded } from '../../testing/random';
import { Battle } from './Battle';

const fight = (team: readonly SpeciesId[], random = seeded(3)): Battle =>
  new Battle({
    team: team.map((id) => SPECIES[id]),
    opponent: {
      kind: 'boss',
      species: machiyoiFor(team.length),
      id: 'machiyoi',
      yieldsAt: YIELDS_AT,
      asks: ASKING,
    },
    attacks: ATTACKS,
    chart: TYPE_CHART,
    rules: COMBAT_RULES,
    capture: CAPTURE_RULES,
    year: 7,
    random,
  });

const TEAM = ['aobi', 'oboroga', 'okuro', 'ikunagi'] as const satisfies readonly SpeciesId[];

type Answers = readonly boolean[];

/** One fight, `skill` the share of landed gestures: how it ended, who is down, and each of her blows. */
function play(battle: Battle, answers: Answers, skill: number, random: () => number, care = false) {
  const gesture = () => (random() < skill ? 'success' : 'miss');
  const asked: number[] = [];
  let toldAt: number | null = null;
  const phase = () => battle.phase;
  while (phase() !== 'yielded' && phase() !== 'lost') {
    if (care && phase() === 'choose' && battle.mayShield) battle.shield(gesture());
    else if (care && phase() === 'choose' && battle.maySlow) battle.slow(gesture());
    else if (
      care &&
      phase() === 'choose' &&
      battle.noHeal === null &&
      battle.player.hp <= battle.player.maxHp / 2
    )
      battle.heal(gesture());
    else if (phase() === 'choose') {
      const powers = battle.playerAttacks.map((attack) => attack.power);
      battle.choose(powers.indexOf(Math.max(...powers)));
      battle.resolveAttack(gesture());
    } else if (phase() === 'ask') {
      asked.push(battle.question);
      battle.answer(answers[battle.question] ?? true);
    } else if (phase() === 'defend') {
      if (battle.tells) toldAt = battle.foe.hp;
      battle.resolveDefense(gesture());
    } else battle.sendIn(battle.team.findIndex((_, i) => battle.maySwitchTo(i)));
  }
  return {
    won: phase() === 'yielded',
    down: battle.team.filter((mate) => mate.hp === 0).length,
    asked,
    toldAt,
  };
}

const ALL: readonly Answers[] = [0, 1, 2, 3, 4, 5, 6, 7].map((n) =>
  [0, 1, 2].map((i) => ((n >> i) & 1) === 1),
);
const TRUE = [true, true, true];
const SPARED = [false, false, false];

function nights(
  house: HouseId,
  answers: Answers,
  skill: number,
  mates: readonly SpeciesId[],
  care = false,
) {
  const random = seeded(11);
  let [won, down] = [0, 0];
  for (let n = 0; n < 200; n++) {
    const end = play(fight([shikiOf(house), ...mates], random), answers, skill, random, care);
    if (end.won) won++;
    down += end.down;
  }
  return { won: won / 200, down: down / 200 };
}

describe('the one who asks (#545)', () => {
  it('asks her three questions, in order, before she gives in', () => {
    expect(QUESTIONS).toHaveLength(ASKING.at.length);
    for (const answers of ALL) {
      const end = play(fight(TEAM), answers, 1, seeded(5));
      expect(end).toMatchObject({ won: true, asked: [0, 1, 2] });
      // Told the truth, she has nothing left to say herself.
      expect(end.toldAt !== null).toBe(answers.includes(false));
    }
  });

  it('stops the blow that would go past her question', () => {
    const giant = { ...SPECIES.aobi, attack: 9999 };
    const battle = new Battle({
      ...{ attacks: ATTACKS, chart: TYPE_CHART, rules: COMBAT_RULES, capture: CAPTURE_RULES },
      ...{ team: [giant], year: 7, random: () => 0 },
      opponent: { kind: 'boss', species: MACHIYOI, id: 'm', yieldsAt: YIELDS_AT, asks: ASKING },
    });
    battle.choose(0);
    battle.resolveAttack('success');
    expect(battle.phase).toBe('ask');
    expect(battle.foe.hp).toBe(Math.ceil(MACHIYOI.hp * (ASKING.at[0] ?? 0)));
  });

  it('strikes harder once told the truth, for one blow; spared, softer', () => {
    const blow = (truth: boolean | null) => {
      const battle = fight(TEAM, () => 0);
      while (battle.phase !== 'ask') {
        if (battle.phase === 'choose') {
          battle.choose(0);
          battle.resolveAttack('miss');
        } else if (truth === null) return battle.resolveDefense('miss').damage;
        else battle.resolveDefense('success');
      }
      battle.answer(truth ?? true);
      return battle.resolveDefense('miss').damage;
    };
    expect(blow(true)).toBeGreaterThan(blow(null) * 1.1);
    expect(blow(false)).toBeLessThan(blow(null) * 0.8);
  });

  it('strikes hardest of all when she says it herself, the more so the more was hidden', () => {
    const harder = [ASKING.truth, ...ASKING.told];
    harder.slice(1).forEach((told, i) => expect(told).toBeGreaterThan(harder[i] ?? 0));
    expect(ASKING.tellsAt).toBeGreaterThan(YIELDS_AT);
  });

  it.each(HOUSE_IDS)('is won by %s either way, not without a fight', (house) => {
    const full = ['oboroga', 'okuro', 'ikunagi'] as const;
    for (const answers of [TRUE, SPARED]) {
      const usual = nights(house, answers, 0.5, full);
      expect(usual.won).toBeGreaterThan(0.7);
      expect(usual.down).toBeGreaterThan(0.6);
      expect(nights(house, answers, 0, full).won).toBeLessThan(0.1);
      // Two of the first years, or nobody but the shiki: a good hand, and every spell.
      expect(nights(house, answers, 0.85, ['hayute', 'yudaki'], true).won).toBeGreaterThan(0.6);
      expect(nights(house, answers, 0.85, [], true).won).toBeGreaterThan(0.75);
    }
  });
});
