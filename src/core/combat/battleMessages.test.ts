import { describe, expect, it } from 'vitest';
import type { TextParams, Translator } from '../i18n/Translator';
import type { Cast, Hit } from './Battle';
import {
  castLines,
  forbiddenLine,
  hitLines,
  joinLines,
  matchupLine,
  spellLine,
  spellReady,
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

describe('spellReady (#604)', () => {
  const ready = { mayCast: true, noHeal: null, mayShield: true, maySlow: true } as const;
  it.each([
    ['tame', { mayCast: false }],
    ['bind', { mayCast: false }],
    ['heal', { noHeal: 'spent' }],
    ['heal', { noHeal: 'full' }],
    ['shield', { mayShield: false }],
    ['slow', { maySlow: false }],
  ] as const)('%s: greyed with %o, and only it', (method, over) => {
    expect(spellReady(method, ready)).toBe(true);
    expect(spellReady(method, { ...ready, ...over })).toBe(false);
  });
});

describe('spellLine (#588)', () => {
  const battle = {
    mayCast: true,
    foeRank: 1,
    bindAt: 0.5,
    noHeal: null,
    mayShield: true,
    maySlow: true,
    foe: { hp: 30, maxHp: 30 },
    player: { species: { name: 'Aobi' } },
  } as const;
  const said = (method: Parameters<typeof spellLine>[0], over: object = {}): string =>
    spellLine(method, { ...battle, ...over })(keys).replace(/\(.*/, '');

  it('says what each spell does', () => {
    for (const method of ['tame', 'bind', 'heal', 'shield', 'slow'] as const) {
      expect(said(method)).toBe(`battle.spell.${method}`);
    }
  });

  it('says when the creature is weak enough to be bound, at the mark and under it', () => {
    expect(said('bind', { foe: { hp: 16, maxHp: 30 } })).toBe('battle.spell.bind');
    expect(said('bind', { foe: { hp: 15, maxHp: 30 } })).toBe('battle.spell.bindNow');
    expect(said('bind', { foe: { hp: 1, maxHp: 30 } })).toBe('battle.spell.bindNow');
  });

  it('says why a spell cannot be cast', () => {
    expect(said('tame', { mayCast: false })).toBe('battle.spell.rank');
    expect(said('bind', { mayCast: false, bindAt: null })).toBe('battle.spell.rank');
    expect(said('heal', { noHeal: 'spent' })).toBe('battle.spell.spent');
    expect(said('heal', { noHeal: 'full' })).toBe('battle.heal.full');
    expect(said('shield', { mayShield: false })).toBe('battle.spell.spent');
    expect(said('slow', { maySlow: false })).toBe('battle.spell.spent');
  });
});

describe('joinLines', () => {
  it('joins the lines with a space', () => {
    expect(joinLines([() => 'a', () => 'b'], keys)).toBe('a b');
  });
});
