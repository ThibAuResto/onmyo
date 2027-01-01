import { describe, expect, it, vi } from 'vitest';
import { Battle, type BattleSetup } from './Battle';
import type { AttackDef, CaptureRules, CombatRules, Rank, SpeciesDef, StoryRules } from './model';

const RULES: CombatRules = {
  amplify: 1.5,
  parry: 0.5,
  strong: 2,
  weak: 0.5,
  spread: 0,
  parryGesture: { kind: 'tap', durationMs: 1000, targetMs: 500, toleranceMs: 100 },
  holdBarSpan: 1.3,
  disobey: 0.3,
  heal: { share: 0.4, gestureFactor: 1.5, casts: 1 },
  shield: { missed: { through: 0.5, blows: 1 }, landed: { through: 0.2, blows: 2 }, casts: 1 },
  slow: { missed: 1.5, landed: 2, turns: 2, casts: 1 },
  watcher: { lastShare: 0.25, orderFactor: 2 },
};

const TAP = { kind: 'tap', durationMs: 1000, targetMs: 500, toleranceMs: 100 } as const;

const ATTACKS: Record<string, AttackDef> = {
  splash: { name: 'a.splash', type: 'water', power: 10, gesture: TAP },
  bash: { name: 'a.bash', type: 'rock', power: 10, gesture: TAP },
  lash: { name: 'a.lash', type: 'forest', power: 5, gesture: TAP },
  bite: { name: 'a.bite', type: 'rock', power: 4, gesture: TAP },
};

const SHIKI: SpeciesDef = {
  name: 'Fam',
  type: 'water',
  sheet: 'x',
  hp: 30,
  attack: 10,
  defense: 10,
  attacks: ['splash', 'bash'],
};
const WILD: SpeciesDef = {
  ...SHIKI,
  name: 'Wild',
  type: 'forest',
  hp: 25,
  attacks: ['lash', 'bite'],
};

const CAPTURE: CaptureRules = {
  tame: { goal: 100, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
  bind: { maxHpShare: 0.5, gestureHpShare: 0.6 },
  outcome: {
    tame: { morale: 10, loyalty: 1, mayTurnDark: false },
    bind: { morale: -10, loyalty: 0.5, mayTurnDark: true },
  },
};

function setup(random: () => number = () => 0, hp?: number, rank: Rank = 1): BattleSetup {
  return {
    team: [SHIKI],
    opponent: {
      kind: 'wild',
      species: WILD,
      id: 'wild',
      rank,
      ...(hp === undefined ? {} : { hp }),
    },
    year: 1,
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
    expect(battle.foe.hp).toBe(25);
  });

  it('runs a whole round: choose, attack, foe attacks back, choose again', () => {
    const battle = new Battle(setup());
    expect(battle.choose(1).name).toBe('a.bash');
    expect(battle.phase).toBe('attack');

    const hit = battle.resolveAttack('success');
    expect(hit).toMatchObject({ target: 'foe', damage: 15, amplified: true, effectiveness: 1 });
    expect(battle.foe.hp).toBe(10);
    expect(battle.phase).toBe('defend');
    expect(battle.foeAttack.name).toBe('a.lash');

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

  it('draws the damage roll, then the foe attack, then its roll, in that order', () => {
    // spread 0.5: a roll of 0.5 takes a quarter off. The draws are pinned one by one,
    // so swapping two of them in Battle breaks this test.
    const random = vi
      .fn<() => number>()
      .mockReturnValueOnce(0.5) // the player's damage roll
      .mockReturnValueOnce(0) // the foe picks its first attack, lash
      .mockReturnValueOnce(0); // the foe's damage roll: full
    const battle = new Battle({ ...setup(random), rules: { ...RULES, spread: 0.5 } });
    battle.choose(1);
    expect(battle.resolveAttack('miss')).toMatchObject({ damage: 8, matchup: 'neutral' });
    expect(battle.foeAttack.name).toBe('a.lash');
    expect(battle.resolveDefense('miss')).toMatchObject({ damage: 10, matchup: 'strong' });
    expect(random).toHaveBeenCalledTimes(3);
  });

  it('tells a weak matchup apart', () => {
    const battle = new Battle(setup());
    battle.choose(0);
    expect(battle.resolveAttack('miss')).toMatchObject({ matchup: 'weak', effectiveness: 0.5 });
  });

  it('picks the foe attack with the injected random', () => {
    const battle = new Battle(setup(() => 0.99));
    battle.choose(1);
    battle.resolveAttack('miss');
    expect(battle.foeAttack.name).toBe('a.bite');
  });

  it('ends as the wild creature flees at 0 HP, never below: it is never beaten (GAME_DESIGN.md §6)', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success');
    battle.resolveDefense('success');
    battle.choose(1);
    battle.resolveAttack('success');
    expect(battle.foe.hp).toBe(0);
    expect(battle.phase).toBe('fled');
  });

  it('starts the wild creature at the HP it kept from an earlier fight', () => {
    const battle = new Battle(setup(() => 0, 7));
    expect(battle.foe).toMatchObject({ hp: 7, maxHp: 25 });
  });

  it('rejects a starting HP outside 1 to the maximum', () => {
    expect(() => new Battle(setup(() => 0, 0))).toThrow(/HP/);
    expect(() => new Battle(setup(() => 0, 26))).toThrow(/HP/);
  });

  it('is lost when the shiki drops to 0 HP', () => {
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
    const first = battle.cast('tame', 'miss');
    expect(first).toEqual({ method: 'tame', held: true, trust: 50 });
    expect(battle.trust).toBe(50);
    expect(battle.phase).toBe('defend');
    expect(battle.bond).toBeNull();
    battle.resolveDefense('success');

    expect(battle.cast('tame', 'miss').trust).toBe(100);
    expect(battle.phase).toBe('captured');
    expect(battle.bond).toMatchObject({ species: 'wild', method: 'tame', morale: 10 });
  });

  it('tames more slowly a creature already hurt', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success'); // 25 → 10 HP
    battle.resolveDefense('success');
    expect(battle.cast('tame', 'miss').trust).toBe(30);
  });

  it('never counts trust past its goal', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success');
    battle.resolveDefense('success');
    for (let i = 0; i < 3; i++) {
      battle.cast('tame', 'miss');
      battle.resolveDefense('success');
    }
    expect(battle.cast('tame', 'miss').trust).toBe(100);
    expect(battle.trust).toBe(100);
    expect(battle.phase).toBe('captured');
  });

  it('fails to bind a creature still strong, and loses the turn', () => {
    const battle = new Battle(setup());
    expect(battle.cast('bind', 'miss')).toEqual({ method: 'bind', held: false, trust: 0 });
    expect(battle.phase).toBe('defend');
    expect(battle.bond).toBeNull();
  });

  it('binds a weakened creature in one turn', () => {
    const battle = new Battle(setup());
    battle.choose(1);
    battle.resolveAttack('success'); // 25 → 10 HP, under half
    battle.resolveDefense('success');
    expect(battle.cast('bind', 'miss').held).toBe(true);
    expect(battle.phase).toBe('captured');
    expect(battle.bond).toMatchObject({ method: 'bind', morale: -10, mayTurnDark: true });
  });

  it('earns more trust when the taming gesture landed (#58)', () => {
    const battle = new Battle(setup());
    expect(battle.cast('tame', 'success').trust).toBe(75);
    expect(battle.phase).toBe('defend');
  });

  it('binds a little higher when the binding gesture landed (#58)', () => {
    // 14 of 25 HP: above half, under the landed gesture's 60 %.
    expect(new Battle(setup(undefined, 14)).cast('bind', 'miss').held).toBe(false);
    const battle = new Battle(setup(undefined, 14));
    expect(battle.cast('bind', 'success').held).toBe(true);
    expect(battle.phase).toBe('captured');
  });

  it('casts only when the player chooses', () => {
    const battle = new Battle(setup());
    battle.choose(0);
    expect(() => battle.cast('tame', 'miss')).toThrow();
  });

  it('allows capture of a creature ranked up to the school year', () => {
    expect(new Battle(setup()).mayCapture).toBe(true);
    expect(new Battle({ ...setup(() => 0, undefined, 3), year: 3 }).mayCapture).toBe(true);
  });

  it('marks the HP a binding holds at, the creature met before with its own (#588)', () => {
    const made = setup();
    expect(new Battle(made).bindAt).toBe(made.capture.bind.gestureHpShare);
    const rules = { ...made.capture, bind: { maxHpShare: 0.3, gestureHpShare: 0.45 } };
    const { opponent } = made;
    if (opponent.kind !== 'wild') throw new Error('Not a wild creature');
    expect(new Battle({ ...made, opponent: { ...opponent, rules } }).bindAt).toBe(0.45);
  });

  it('forbids capture of a creature ranked above the school year (GAME_DESIGN.md §3.2)', () => {
    const battle = new Battle(setup(() => 0, 1, 5));
    expect(battle.mayCapture).toBe(false);
    expect(battle.bindAt).toBeNull();
    expect(() => battle.cast('tame', 'miss')).toThrow(/rank 5/);
    expect(() => battle.cast('bind', 'miss')).toThrow(/rank 5/);
    // Nothing happened: no trust, no bond, the player still chooses.
    expect(battle.trust).toBe(0);
    expect(battle.bond).toBeNull();
    expect(battle.phase).toBe('choose');
  });

  it('tells the rank and the year the rule checked', () => {
    const battle = new Battle(setup(() => 0, undefined, 5));
    expect(battle.foeRank).toBe(5);
    expect(battle.year).toBe(1);
  });

  it('needs a school year from 1 to 7', () => {
    for (const year of [0, 8, 1.5, NaN]) {
      expect(() => new Battle({ ...setup(), year }), String(year)).toThrow(/school year/);
    }
    expect(new Battle({ ...setup(), year: 7 }).year).toBe(7);
  });
});

describe('Battle duel', () => {
  const FIRST: SpeciesDef = { ...WILD, name: 'First', hp: 10 };
  const SECOND: SpeciesDef = { ...WILD, name: 'Second', type: 'rock', hp: 12 };

  function duel(team: readonly SpeciesDef[] = [FIRST, SECOND]): Battle {
    return new Battle({ ...setup(), opponent: { kind: 'duel', team } });
  }

  it('faces the first of the team, the rest waiting', () => {
    const battle = duel();
    expect(battle.isDuel).toBe(true);
    expect(battle.foe.species.name).toBe('First');
    expect(battle.foesLeft).toBe(1);
  });

  it('sends the next one in once a foe is down, at full HP, then the player chooses', () => {
    const battle = duel();
    battle.choose(1);
    expect(battle.resolveAttack('success').damage).toBe(15);
    expect(battle.foe.hp).toBe(0);
    expect(battle.phase).toBe('next');

    const next = battle.nextFoe();
    expect(next.species.name).toBe('Second');
    expect(battle.foe).toBe(next);
    expect(next.hp).toBe(12);
    expect(battle.foesLeft).toBe(0);
    expect(battle.phase).toBe('choose');
  });

  it('is won once the last of the team is down', () => {
    const battle = duel();
    battle.choose(1);
    battle.resolveAttack('success');
    battle.nextFoe();
    battle.choose(0); // water vs rock: neutral here, 15 amplified
    battle.resolveAttack('success');
    expect(battle.phase).toBe('won');
    expect(() => battle.nextFoe()).toThrow();
  });

  it("is lost when the player's last creature drops, whatever is left of the rival's team", () => {
    const battle = duel([{ ...FIRST, hp: 99 }]);
    for (let round = 0; round < 3; round++) {
      battle.choose(0);
      battle.resolveAttack('miss');
      battle.resolveDefense('miss');
    }
    expect(battle.phase).toBe('lost');
  });

  it('refuses any capture: a duel is fought, never captured', () => {
    const battle = duel();
    expect(() => battle.cast('tame', 'miss')).toThrow(/duel/);
    expect(() => battle.cast('bind', 'miss')).toThrow(/duel/);
    expect(battle.mayCapture).toBe(false);
    expect(battle.phase).toBe('choose');
  });

  it('needs a team', () => {
    expect(() => duel([])).toThrow(/team/);
  });

  it('is no duel against a wild creature', () => {
    expect(new Battle(setup()).isDuel).toBe(false);
  });
});

describe('Battle against a boss', () => {
  const boss = () =>
    new Battle({
      ...setup(() => 0),
      opponent: { kind: 'boss', species: { ...WILD, hp: 40 }, id: 'lost', yieldsAt: 0.25 },
    });

  it('gives in once weak enough, never beaten down', () => {
    const battle = boss();
    battle.foe.hp = 11;
    battle.choose(0);
    battle.resolveAttack('success');
    expect(battle.phase).toBe('yielded');
    expect(battle.foe.hp).toBeGreaterThanOrEqual(1);
  });

  it('is taken by no spell', () => {
    const battle = boss();
    expect(battle.mayCast).toBe(false);
    expect(() => battle.cast('tame', 'success')).toThrow();
  });
});

describe('Battle beside a watcher (docs/year-6.md)', () => {
  const beside = (method: 'tame' | 'bind', foeHp = 90) =>
    new Battle({
      ...setup(() => 0),
      opponent: { kind: 'boss', species: { ...WILD, hp: foeHp }, id: 'one', yieldsAt: 0.25 },
      watcher: { species: { ...SHIKI, name: 'Watch' }, method },
    });

  it('tamed, comes by itself before the last blow, once, and strikes back', () => {
    const battle = beside('tame');
    expect(() => battle.order()).toThrow();
    battle.choose(1);
    battle.resolveAttack('miss');
    const far = battle.resolveDefense('miss');
    expect(far.answered).toBeUndefined();
    const { player } = battle;
    player.hp = 10;
    const foeHp = battle.foe.hp;
    battle.choose(1);
    const mine = battle.resolveAttack('miss');
    const hit = battle.resolveDefense('miss');
    expect(hit.damage).toBe(0);
    expect(player.hp).toBe(10);
    expect(hit.answered?.damage).toBeGreaterThan(0);
    expect(battle.foe.hp).toBe(foeHp - mine.damage - (hit.answered?.damage ?? 0));
    expect(battle.watcherSpent).toBe(true);
    expect(battle.phase).toBe('choose');
    // The next one falls on whoever is out.
    battle.foe.hp = 40;
    battle.choose(1);
    battle.resolveAttack('miss');
    expect(battle.resolveDefense('miss').damage).toBeGreaterThan(0);
    expect(player.hp).toBeLessThan(10);
  });

  it('bound, strikes when told to, harder, once, and costs no turn', () => {
    const battle = beside('bind', 60);
    const hit = battle.order();
    expect(battle.phase).toBe('choose');
    expect(hit.attack.name).toBe('a.bash');
    battle.choose(1);
    expect(hit.damage).toBe(battle.resolveAttack('miss').damage * 2);
    battle.resolveDefense('miss');
    expect(() => battle.order()).toThrow();
    // It never comes by itself.
    battle.player.hp = 1;
    battle.choose(1);
    battle.resolveAttack('miss');
    expect(battle.resolveDefense('miss').answered).toBeUndefined();
    expect(battle.phase).toBe('lost');
  });

  it('may end the fight', () => {
    const battle = beside('bind');
    battle.foe.hp = 12;
    battle.order();
    expect(battle.phase).toBe('yielded');
  });
});

describe('Battle story encounter', () => {
  // Harder than a capture: a longer calm, a lower binding threshold.
  const STORY: StoryRules = {
    tame: { goal: 150, gain: 30, healthyGain: 50, healthyShare: 0.5, gestureFactor: 1.5 },
    bind: { maxHpShare: 0.2, gestureHpShare: 0.3 },
  };

  function encounter(random: () => number = () => 0): Battle {
    return new Battle({
      ...setup(random),
      opponent: { kind: 'story', species: WILD, id: 'lost', rules: STORY },
    });
  }

  it('is no capture: the rank rule stays out, yet both spells may be cast', () => {
    const battle = encounter();
    expect(battle.isStory).toBe(true);
    expect(battle.isDuel).toBe(false);
    expect(battle.mayCapture).toBe(false);
    expect(battle.mayCast).toBe(true);
    expect(battle.foeRank).toBeNull();
  });

  it('never drops under 1 HP: attacks weaken it, only a spell ends the fight', () => {
    const battle = encounter();
    for (let round = 0; round < 3; round++) {
      battle.choose(1);
      battle.resolveAttack('success');
      if (battle.phase === 'defend') battle.resolveDefense('success');
    }
    expect(battle.foe.hp).toBe(1);
    expect(battle.phase).toBe('choose');
  });

  it('soothes it once the calm is full, with its own goal; nothing is captured', () => {
    const battle = encounter();
    expect(battle.trustGoal).toBe(150);
    expect(battle.cast('tame', 'miss')).toEqual({ method: 'tame', held: true, trust: 50 });
    expect(battle.phase).toBe('defend');
    battle.resolveDefense('success');
    battle.cast('tame', 'miss');
    battle.resolveDefense('success');
    expect(battle.cast('tame', 'miss').trust).toBe(150);
    expect(battle.phase).toBe('soothed');
    expect(battle.bond).toBeNull();
  });

  it('repels it only under its own HP threshold, else the turn is lost', () => {
    const battle = encounter();
    battle.choose(1);
    battle.resolveAttack('success'); // 25 → 10 HP: 40 %, above 20 %
    battle.resolveDefense('success');
    expect(battle.cast('bind', 'miss').held).toBe(false);
    expect(battle.phase).toBe('defend');
    battle.resolveDefense('success');
    battle.choose(0);
    battle.resolveAttack('success'); // water on forest: halved, 10 → 2 HP, under 20 %
    battle.resolveDefense('success');
    expect(battle.foe.hp).toBe(2);
    expect(battle.cast('bind', 'miss').held).toBe(true);
    expect(battle.phase).toBe('repelled');
    expect(battle.bond).toBeNull();
  });

  it('is lost when the shiki drops: nothing is kept', () => {
    const battle = new Battle({
      ...setup(),
      opponent: { kind: 'story', species: { ...WILD, hp: 99 }, id: 'lost', rules: STORY },
    });
    for (let round = 0; round < 3; round++) {
      battle.choose(0);
      battle.resolveAttack('miss');
      battle.resolveDefense('miss');
    }
    expect(battle.phase).toBe('lost');
  });
});

describe('Battle team', () => {
  const MATE: SpeciesDef = { ...SHIKI, name: 'Mate', type: 'rock', hp: 20, attacks: ['bite'] };
  const THIRD: SpeciesDef = { ...SHIKI, name: 'Third', hp: 5 };

  function teamBattle(team: readonly SpeciesDef[] = [SHIKI, MATE, THIRD], foeHp = 99): Battle {
    return new Battle({
      ...setup(),
      team,
      opponent: { kind: 'wild', species: { ...WILD, hp: foeHp }, id: 'wild', rank: 1 },
    });
  }

  /** The player misses, the foe's lash lands unparried: 10 on water, 5 on rock. */
  function round(battle: Battle): void {
    battle.choose(0);
    battle.resolveAttack('miss');
    battle.resolveDefense('miss');
  }

  it('starts with the first of the team out, every one at full HP', () => {
    const battle = teamBattle();
    expect(battle.team.map((f) => [f.species.name, f.hp])).toEqual([
      ['Fam', 30],
      ['Mate', 20],
      ['Third', 5],
    ]);
    expect(battle.active).toBe(0);
    expect(battle.player).toBe(battle.team[0]);
  });

  it('needs a team', () => {
    expect(() => teamBattle([])).toThrow(/team/);
  });

  it('switches at the cost of the turn: the foe strikes the newcomer', () => {
    const battle = teamBattle();
    expect(battle.maySwitchTo(1)).toBe(true);
    expect(battle.switchTo(1)).toBe(battle.team[1]);
    expect(battle.active).toBe(1);
    expect(battle.phase).toBe('defend');
    expect(battle.resolveDefense('miss')).toMatchObject({ target: 'player', damage: 5 });
    expect(battle.team[1]?.hp).toBe(15);
    expect(battle.team[0]?.hp).toBe(30);
    expect(battle.phase).toBe('choose');
  });

  it('fights with the attacks of the creature out', () => {
    const battle = teamBattle();
    battle.switchTo(1);
    battle.resolveDefense('miss');
    expect(battle.playerAttacks.map((a) => a.name)).toEqual(['a.bite']);
    expect(battle.choose(0).name).toBe('a.bite');
    expect(() => battle.choose(1)).toThrow();
  });

  it('refuses to switch to the creature out, one down, or one not in the team', () => {
    const battle = teamBattle([SHIKI, MATE, { ...THIRD, hp: 10 }]);
    battle.switchTo(2);
    battle.resolveDefense('miss'); // Third: 10 → 0
    expect(battle.phase).toBe('down');
    battle.sendIn(0);
    for (const index of [0, 2, 3, -1]) {
      expect(battle.maySwitchTo(index), String(index)).toBe(false);
      expect(() => battle.switchTo(index), String(index)).toThrow();
    }
    expect(battle.phase).toBe('choose');
  });

  it('switches only when the player chooses', () => {
    const battle = teamBattle();
    battle.choose(0);
    expect(() => battle.switchTo(1)).toThrow();
  });

  it('waits for the player to send another in when one is down, with no turn lost', () => {
    const battle = teamBattle();
    for (let i = 0; i < 3; i++) round(battle);
    expect(battle.player.hp).toBe(0);
    expect(battle.phase).toBe('down');
    expect(() => battle.choose(0)).toThrow();
    expect(battle.sendIn(2)).toBe(battle.team[2]);
    expect(battle.active).toBe(2);
    expect(battle.phase).toBe('choose');
  });

  it('sends in only one still standing', () => {
    const battle = teamBattle();
    for (let i = 0; i < 3; i++) round(battle);
    expect(() => battle.sendIn(0)).toThrow();
    expect(() => battle.sendIn(5)).toThrow();
    expect(battle.phase).toBe('down');
  });

  it('is lost only once the whole team is down', () => {
    const battle = teamBattle([SHIKI, THIRD]);
    for (let i = 0; i < 3; i++) round(battle);
    battle.sendIn(1);
    round(battle);
    expect(battle.phase).toBe('lost');
  });

  it('keeps the wild creature and its trust across a switch', () => {
    const battle = teamBattle();
    battle.cast('tame', 'miss');
    battle.resolveDefense('miss');
    battle.switchTo(1);
    battle.resolveDefense('miss');
    expect(battle.trust).toBe(50);
    expect(battle.foe.hp).toBe(99);
  });
});

describe('disobedience (#57)', () => {
  const two = (loyalty: readonly number[], roll: number): Battle =>
    new Battle({ ...setup(() => roll), team: [SHIKI, { ...SHIKI, name: 'Bound' }], loyalty });

  it('never touches a loyal creature, nor a team with no loyalty given', () => {
    expect(new Battle(setup(() => 0)).disobeys()).toBe(false);
    const battle = two([1, 1], 0);
    expect(battle.disobeys()).toBe(false);
    expect(battle.phase).toBe('choose');
  });

  it('costs the turn: the foe strikes, and the player may parry', () => {
    const battle = two([0.5], 0.14);
    expect(battle.disobeys()).toBe(true);
    expect(battle.phase).toBe('defend');
    expect(battle.foe.hp).toBe(battle.foe.maxHp);
    battle.resolveDefense('success');
    expect(battle.phase).toBe('choose');
  });

  it('gets rarer with loyalty', () => {
    expect(two([0.5], 0.16).disobeys()).toBe(false);
    expect(two([0], 0.29).disobeys()).toBe(true);
    expect(two([0], 0.31).disobeys()).toBe(false);
  });

  it('follows the creature out, not the first of the team', () => {
    const battle = two([1, 0.5], 0);
    battle.switchTo(1);
    battle.resolveDefense('miss');
    expect(battle.disobeys()).toBe(true);
  });
});

describe('Itawari, the care of year 2 (#296)', () => {
  const hurt = (from = setup()): Battle => {
    const battle = new Battle(from);
    battle.choose(1);
    battle.resolveAttack('miss');
    battle.resolveDefense('miss');
    return battle;
  };

  it('gives HP back at the cost of the turn, more on a landed gesture, never over the full', () => {
    const missed = hurt();
    expect(missed.player.hp).toBe(20);
    expect(missed.heal('miss')).toBe(10);
    expect(missed.player.hp).toBe(30);
    expect(missed.phase).toBe('defend');
    const strong = hurt({ ...setup(), team: [{ ...SHIKI, hp: 60 }] });
    expect(strong.heal('miss')).toBe(10);
    const low = new Battle({ ...setup(), team: [{ ...SHIKI, hp: 20 }] });
    low.choose(1);
    low.resolveAttack('miss');
    low.resolveDefense('miss');
    expect(low.heal('success')).toBe(10);
  });

  it('is cast once a fight, and not on a creature at full HP: the turn is kept', () => {
    const fresh = new Battle(setup());
    expect(fresh.noHeal).toBe('full');
    expect(() => fresh.heal('miss')).toThrow();
    expect(fresh.phase).toBe('choose');
    const battle = hurt();
    expect(battle.noHeal).toBeNull();
    battle.heal('success');
    battle.resolveDefense('miss');
    expect(battle.noHeal).toBe('spent');
    expect(() => battle.heal('miss')).toThrow();
  });

  it('works in a duel, where nothing may be captured', () => {
    const battle = hurt({ ...setup(), opponent: { kind: 'duel', team: [WILD] } });
    expect(battle.heal('miss')).toBeGreaterThan(0);
  });
});

describe('Kabai, the guard of year 4 (#390)', () => {
  /** What the foe's next blow takes, the player's creature striking in between. */
  const blow = (battle: Battle): number => {
    if (battle.phase === 'choose') {
      battle.choose(1);
      battle.resolveAttack('miss');
    }
    return battle.resolveDefense('miss').damage;
  };
  const plain = { ...setup(), opponent: { kind: 'duel', team: [{ ...WILD, hp: 9999 }] } } as const;

  it('costs the turn, softens the next blow, far more on a landed gesture, which holds twice', () => {
    const team = [{ ...SHIKI, hp: 9999 }];
    const whole = blow(new Battle({ ...plain, team }));
    const missed = new Battle({ ...plain, team });
    missed.shield('miss');
    expect(missed.phase).toBe('defend');
    expect(missed.guarded).toBe(true);
    expect(blow(missed)).toBe(whole / 2);
    expect(missed.guarded).toBe(false);
    expect(blow(missed)).toBe(whole);
    const landed = new Battle({ ...plain, team });
    landed.shield('success');
    expect(blow(landed)).toBe(whole / 5);
    expect(blow(landed)).toBe(whole / 5);
    expect(blow(landed)).toBe(whole);
  });

  it('is cast once a fight, in a duel too', () => {
    const battle = new Battle(plain);
    battle.shield('success');
    battle.resolveDefense('miss');
    expect(battle.mayShield).toBe(false);
    expect(() => battle.shield('success')).toThrow();
    expect(battle.phase).toBe('choose');
  });

  it('slows every gesture over two whole turns after the foe answers, once a fight', () => {
    const battle = new Battle({ ...plain, team: [{ ...SHIKI, hp: 9999 }] });
    expect(battle.slowness).toBe(1);
    battle.slow('success');
    expect(battle.phase).toBe('defend');
    expect(battle.maySlow).toBe(false);
    battle.resolveDefense('success');
    for (let turn = 0; turn < 2; turn++) {
      expect(battle.slowness).toBe(2);
      battle.choose(0);
      battle.resolveAttack('miss');
      expect(battle.slowness).toBe(2);
      battle.resolveDefense('success');
    }
    expect(battle.slowness).toBe(1);
    expect(() => battle.slow('success')).toThrow();
  });
});
