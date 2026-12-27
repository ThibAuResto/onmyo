import { describe, expect, it } from 'vitest';
import type { TextParams, Translator } from '../i18n/Translator';
import type { Cast, Hit } from './Battle';
import {
  castLines,
  forbiddenLine,
  hitLines,
  holdsLine,
  joinLines,
  matchupLine,
  storyCastLines,
} from './battleMessages';
import type { AttackDef } from './model';

/** Writes each line as its key, values after it: the test reads what would be looked up. */
const keys = {
  t: (key: string, params?: TextParams) =>
    params === undefined ? key : `${key}(${Object.values(params).join(',')})`,
} as unknown as Translator;

const lines = (made: ReturnType<typeof hitLines>): string[] => made.map((line) => line(keys));

const ATTACK: AttackDef = {
  name: 'attack.splash',
  type: 'water',
  power: 10,
  gesture: { kind: 'tap', durationMs: 1000, targetMs: 500, toleranceMs: 100 },
};

const hit = (over: Partial<Hit>): Hit => ({
  attacker: 'player',
  target: 'foe',
  attack: ATTACK,
  damage: 7,
  effectiveness: 1,
  matchup: 'neutral',
  amplified: false,
  parried: false,
  guarded: false,
  ...over,
});

describe('hitLines', () => {
  it('says whether the player amplified the attack', () => {
    expect(lines(hitLines(hit({ amplified: true }), 'Aobi', 'Hayute'))).toEqual([
      'battle.uses(Aobi,attack.splash)',
      'battle.amplified',
      'battle.damage(Hayute,7)',
    ]);
    expect(lines(hitLines(hit({ amplified: false }), 'Aobi', 'Hayute'))[1]).toBe('battle.missed');
  });

  it('says parried only for the foe, and only when the player parried', () => {
    const foe = { attacker: 'foe', target: 'player' } as const;
    expect(lines(hitLines(hit({ ...foe, parried: true }), 'Hayute', 'Aobi'))).toEqual([
      'battle.uses(Hayute,attack.splash)',
      'battle.parried',
      'battle.damage(Aobi,7)',
    ]);
    expect(lines(hitLines(hit({ ...foe, parried: false }), 'Hayute', 'Aobi'))).toEqual([
      'battle.uses(Hayute,attack.splash)',
      'battle.damage(Aobi,7)',
    ]);
  });

  it('adds the matchup before the damage, but never for a neutral one', () => {
    expect(lines(hitLines(hit({ matchup: 'strong' }), 'Aobi', 'Hayute'))).toContain(
      'battle.strong',
    );
    expect(lines(hitLines(hit({ matchup: 'weak' }), 'Aobi', 'Hayute'))[2]).toBe('battle.weak');
    expect(lines(hitLines(hit({ matchup: 'neutral' }), 'Aobi', 'Hayute'))).toHaveLength(3);
  });
});

describe('castLines', () => {
  const spell = { name: 'spell.tame', incantation: 'Nagomi' };
  const cast = (over: Partial<Cast>): Cast => ({ method: 'tame', held: true, trust: 1, ...over });

  it('names the spell and its incantation first', () => {
    expect(castLines(cast({}), false, spell, 'Iwabe')[0]?.(keys)).toBe(
      'capture.casts(spell.tame,Nagomi)',
    );
  });

  it('tells taming that builds trust from taming that captures', () => {
    expect(castLines(cast({}), false, spell, 'Iwabe')[1]?.(keys)).toBe('capture.trust(Iwabe)');
    expect(castLines(cast({}), true, spell, 'Iwabe')[1]?.(keys)).toBe('capture.tamed(Iwabe)');
  });

  it('tells a binding that holds from one that is resisted', () => {
    const bind = { method: 'bind' } as const;
    expect(castLines(cast({ ...bind, held: true }), true, spell, 'Iwabe')[1]?.(keys)).toBe(
      'capture.bound(Iwabe)',
    );
    expect(castLines(cast({ ...bind, held: false }), false, spell, 'Iwabe')[1]?.(keys)).toBe(
      'capture.resists(Iwabe)',
    );
  });

  it('in an exam, says the examiner takes the captured creature back, not that it joins', () => {
    const examiner = 'npc.sensei.name';
    expect(castLines(cast({}), true, spell, 'Hayute', examiner)[1]?.(keys)).toBe(
      'battle.exam.passed(npc.sensei.name,Hayute)',
    );
    expect(
      castLines(cast({ method: 'bind', held: true }), true, spell, 'Hayute', examiner)[1]?.(keys),
    ).toBe('battle.exam.passed(npc.sensei.name,Hayute)');
    expect(castLines(cast({}), false, spell, 'Hayute', examiner)[1]?.(keys)).toBe(
      'capture.trust(Hayute)',
    );
  });
});

describe('forbiddenLine', () => {
  it('names the creature, its rank and the school year', () => {
    expect(forbiddenLine('Kuromoya', 5, 1)(keys)).toBe('capture.forbidden(Kuromoya,5,1)');
  });
});

describe('matchupLine', () => {
  it('is null on a neutral matchup: the question stays', () => {
    expect(matchupLine('attack.splash', 'neutral', 'Takoro')).toBeNull();
  });

  it('names the attack and the creature otherwise', () => {
    expect(matchupLine('attack.splash', 'weak', 'Takoro')?.(keys)).toBe(
      'battle.matchup.weak(attack.splash,Takoro)',
    );
  });
});

describe('joinLines', () => {
  it('joins the lines with a space', () => {
    expect(joinLines([() => 'a', () => 'b'], keys)).toBe('a b');
  });
});

describe('storyCastLines (#188)', () => {
  const tame = { method: 'tame', held: true, trust: 50 } as const;
  const bind = { method: 'bind', held: false, trust: 0 } as const;
  const spell = { name: 'spell.tame', incantation: 'Nagomi' };

  const fresh = { share: 0.2, hurt: false };

  it('tells how far the calm is, and why it is slow (#421)', () => {
    const said = (share: number, hurt: boolean) =>
      lines(storyCastLines(tame, null, spell, 'Shinro', { share, hurt })).slice(1);
    expect(said(0.5, false)).toEqual(['capture.calmHalf(Shinro)']);
    expect(said(0.9, false)).toEqual(['capture.calmNear(Shinro)']);
    expect(said(0.2, true)).toEqual(['capture.calmHurt(Shinro)']);
  });

  it('calms the creature, then soothes it once the calm is full', () => {
    expect(lines(storyCastLines(tame, null, spell, 'Kuromoya', fresh))).toEqual([
      'capture.casts(spell.tame,Nagomi)',
      'capture.calm(Kuromoya)',
    ]);
    expect(storyCastLines(tame, 'soothed', spell, 'Kuromoya', fresh)[1]?.(keys)).toBe(
      'capture.soothed(Kuromoya)',
    );
  });

  it('repels the creature once the seal holds, else the seal gives way', () => {
    expect(storyCastLines(bind, null, spell, 'Kuromoya', fresh)[1]?.(keys)).toBe(
      'capture.climaxResists(Kuromoya)',
    );
    expect(
      storyCastLines({ ...bind, held: true }, 'repelled', spell, 'Kuromoya', fresh)[1]?.(keys),
    ).toBe('capture.repelled(Kuromoya)');
  });
});

describe('holdsLine (#188)', () => {
  it('says the story creature holds on: only a spell ends the fight', () => {
    expect(holdsLine('Kuromoya')(keys)).toBe('battle.climax.holds(Kuromoya)');
  });
});
