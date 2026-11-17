import { describe, expect, it } from 'vitest';
import { Battle, type BattleSetup } from './Battle';
import type { AttackDef, CaptureRules, CombatRules, SpeciesDef } from './model';

const RULES: CombatRules = {
  amplify: 1.5,
  parry: 0.5,
  strong: 2,
  weak: 0.5,
  spread: 0,
  parryGesture: { kind: 'tap', durationMs: 1000, targetMs: 500, toleranceMs: 100 },
};

const TAP = { kind: 'tap', durationMs: 1000, targetMs: 500, toleranceMs: 100 } as const;

const ATTACKS: Record<string, AttackDef> = {
  splash: { name: 'a.splash', type: 'water', power: 10, gesture: TAP },
  bash: { name: 'a.bash', type: 'rock', power: 10, gesture: TAP },
  lash: { name: 'a.lash', type: 'forest', power: 5, gesture: TAP },
  bite: { name: 'a.bite', type: 'rock', power: 4, gesture: TAP },
};

const FAMILIAR: SpeciesDef = {
  name: 'Fam',
  type: 'water',
  sheet: 'x',
  hp: 30,
  attack: 10,
  defense: 10,
  attacks: ['splash', 'bash'],
};
const WILD: SpeciesDef = {
  ...FAMILIAR,
  name: 'Wild',
  type: 'forest',
  hp: 25,
  attacks: ['lash', 'bite'],
};

const CAPTURE: CaptureRules = {
  tame: { goal: 100, gain: 30, healthyGain: 50, healthyShare: 0.5 },
  bind: { maxHpShare: 0.5 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

function setup(random: () => number = () => 0): BattleSetup {
  return {
    player: FAMILIAR,
    wild: WILD,
    wildId: 'wild',
    attacks: ATTACKS,
    chart: { forest: ['water'] },
    rules: RULES,
    capture: CAPTURE,
    random,
  };
}

describe('Battle', () => {
  it('starts on the player choosing, both at full HP', () => {
    const battle = new Battle(setup());
    expect(battle.phase).toBe('choose');
    expect(battle.player.hp).toBe(30);
    expect(battle.wild.hp).toBe(25);
  });

  it('runs a whole round: choose, attack, wild attacks back, choose again', () => {
    const battle = new Battle(setup());
    expect(battle.choose(1).name).toBe('a.bash');
    expect(battle.phase).toBe('attack');

    const hit = battle.resolveAttack('success');
    expect(hit).toMatchObject({ target: 'wild', damage: 15, amplified: true, effectiveness: 1 });
    expect(battle.wild.hp).toBe(10);
    expect(battle.phase).toBe('defend');
    expect(battle.wildAttack.name).toBe('a.lash');

    const back = battle.resolveDefense('miss');
    expect(back).toMatchObject({ target: 'player', damage: 10, parried: false, effectiveness: 2 });
    expect(battle.player.hp).toBe(20);
    expect(battle.phase).toBe('choose');
  });

  it('applies type effectiveness to the player too', () => {
    const battle = new Battle(setup());
    battle.choose(0);
    expect(battle.resolveAttack('miss')).toMatchObject({ damage: 5, effectiveness: 0.5 });
  });

  it('halves the damage of a parried attack', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('miss');
    expect(battle.resolveDefense('success')).toMatchObject({ damage: 5, parried: true });
  });

  it('picks the wild attack with the injected random', () => {
    const battle = new Battle(setup(() => 0.99));
    battle.choose(1);
    battle.resolveAttack('miss');
    expect(battle.wildAttack.name).toBe('a.bite');
  });

  it('is won when the wild creature drops to 0 HP, never below', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success');
    battle.resolveDefense('success');
    battle.choose(1);
    battle.resolveAttack('success');
    expect(battle.wild.hp).toBe(0);
    expect(battle.phase).toBe('won');
  });

  it('is lost when the familiar drops to 0 HP', () => {
    const battle = new Battle(setup());
    for (let round = 0; round < 3; round++) {
      battle.choose(0);
      battle.resolveAttack('miss');
      battle.resolveDefense('miss');
    }
    expect(battle.player.hp).toBe(0);
    expect(battle.phase).toBe('lost');
  });

  it('refuses a step out of turn', () => {
    const battle = new Battle(setup());
    expect(() => battle.resolveAttack('success')).toThrow();
    expect(() => battle.resolveDefense('success')).toThrow();
    battle.choose(0);
    expect(() => battle.choose(0)).toThrow();
  });

  it('refuses an attack the species does not know', () => {
    expect(() => new Battle(setup()).choose(5)).toThrow();
  });
});

describe('Battle capture', () => {
  it('tames over several turns: trust grows, the wild creature strikes back meanwhile', () => {
    const battle = new Battle(setup());
    const first = battle.cast('tame');
    expect(first).toMatchObject({ method: 'tame', held: true, trust: 50, captured: false });
    expect(battle.trust).toBe(50);
    expect(battle.phase).toBe('defend');
    battle.resolveDefense('success');

    const second = battle.cast('tame');
    expect(second).toMatchObject({ trust: 100, captured: true });
    expect(battle.phase).toBe('captured');
    expect(battle.bond).toMatchObject({ species: 'wild', method: 'tame', morale: 10 });
  });

  it('tames more slowly a creature already hurt', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success'); // 25 → 10 HP
    battle.resolveDefense('success');
    expect(battle.cast('tame').trust).toBe(30);
  });

  it('never counts trust past its goal', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success');
    battle.resolveDefense('success');
    for (let i = 0; i < 3; i++) {
      battle.cast('tame');
      battle.resolveDefense('success');
    }
    expect(battle.cast('tame')).toMatchObject({ trust: 100, captured: true });
    expect(battle.trust).toBe(100);
  });

  it('fails to bind a creature still strong, and loses the turn', () => {
    const battle = new Battle(setup());
    expect(battle.cast('bind')).toMatchObject({ method: 'bind', held: false, captured: false });
    expect(battle.phase).toBe('defend');
    expect(battle.bond).toBeNull();
  });

  it('binds a weakened creature in one turn', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success'); // 25 → 10 HP, under half
    battle.resolveDefense('success');
    expect(battle.cast('bind')).toMatchObject({ held: true, captured: true });
    expect(battle.phase).toBe('captured');
    expect(battle.bond).toMatchObject({ method: 'bind', morale: -10, mayTurnDark: true });
  });

  it('casts only when the player chooses', () => {
    const battle = new Battle(setup());
    battle.choose(0);
    expect(() => battle.cast('tame')).toThrow();
  });
});
