import { describe, expect, it } from 'vitest';
import { CAPTURE_RULES, MET_BEFORE } from '../../../data/combat/capture';
import { ATTACKS, COMBAT_RULES, SPECIES, type SpeciesId } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { Battle, type Phase } from './Battle';
import type { CaptureMethod, StoryEnding } from './model';

const SHIKI = ['aobi', 'kawaro', 'takoro'] as const satisfies readonly SpeciesId[];
const WILD = [
  'hayute',
  'iwabe',
  'tadoro',
  'teruga',
  'tsuzumo',
  'isabi',
  'tsuyuma',
  'hamatsu',
  'taruhi',
  'obiko',
  'yudaki',
  'hanobu',
  'oboroga',
  'madeka',
  'sagibi',
  'ikunagi',
  'kiriami',
  'shojime',
  'usukemu',
] as const satisfies readonly SpeciesId[];
/** Those met before, once a climax. */
const MET = ['okuro', 'shinro', 'yurazu', 'miagero'] as const satisfies readonly SpeciesId[];
const FIGHTS = 400;

/** The same draws at each run: a test that changes its mind proves nothing. */
function draws(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

/** The phase as it is now: the loop's test told the compiler it was `choose`. */
const after = (battle: Battle): Phase => battle.phase;

/**
 * Plays fights to a capture: taming from the first turn, or the weakest
 * attack until the seal may hold. `skill` is the share of landed gestures.
 */
function play(
  method: CaptureMethod,
  shiki: SpeciesId,
  wild: (typeof WILD)[number] | (typeof MET)[number],
  skill: number,
  ending?: StoryEnding,
) {
  const rules = ending === undefined ? undefined : MET_BEFORE[wild]?.rules[ending];
  const random = draws(7);
  let captured = 0;
  let lost = 0;
  let turns = 0;
  for (let n = 0; n < FIGHTS; n++) {
    const battle = new Battle({
      team: [SPECIES[shiki]],
      opponent: {
        kind: 'wild',
        species: SPECIES[wild],
        id: wild,
        rank: SPECIES[wild].origin.rank,
        ...(rules === undefined ? {} : { rules }),
      },
      attacks: ATTACKS,
      chart: TYPE_CHART,
      rules: COMBAT_RULES,
      capture: CAPTURE_RULES,
      year: 7,
      random,
    });
    const gesture = () => (random() < skill ? 'success' : 'miss');
    let played = 0;
    while (battle.phase === 'choose') {
      played++;
      const ready = battle.foe.hp <= battle.foe.maxHp * (rules ?? CAPTURE_RULES).bind.maxHpShare;
      if (method === 'tame' || ready) battle.cast(method, gesture());
      else {
        const powers = battle.playerAttacks.map((attack) => attack.power);
        battle.choose(powers.indexOf(Math.min(...powers)));
        battle.resolveAttack(gesture());
      }
      if (after(battle) === 'defend') battle.resolveDefense(gesture());
    }
    if (battle.phase === 'captured') {
      captured++;
      turns += played;
    } else if (battle.phase === 'lost') lost++;
  }
  return { captured: captured / FIGHTS, lost: lost / FIGHTS, turns: turns / captured };
}

const pairs = SHIKI.flatMap((shiki) => WILD.map((wild) => [shiki, wild] as const));

describe.each(pairs)('the capture balance, %s against %s (#183)', (shiki, wild) => {
  it('taming always works in the end, sooner with landed gestures', () => {
    const clumsy = play('tame', shiki, wild, 0);
    const skilled = play('tame', shiki, wild, 1);
    expect(clumsy).toMatchObject({ captured: 1, turns: 3 });
    expect(skilled).toMatchObject({ captured: 1, turns: 2 });
  });

  it('binding, held back, takes the creature most of the time', () => {
    // Missed gestures strike softly: the way to weaken without driving it off.
    const { captured, lost, turns } = play('bind', shiki, wild, 0);
    expect(captured).toBeGreaterThan(0.6);
    expect(lost).toBe(0);
    // The slowest way there is: the weakest attack, no gesture, sometimes a type that resists.
    expect(turns).toBeLessThan(5);
  });
});

const again = SHIKI.flatMap((shiki) => MET.map((wild) => [wild, shiki] as const));

describe.each(again)('%s, met again, against %s (#393, #453, #500, #550)', (wild, shiki) => {
  it('remembers what was done: trust comes sooner to the one who was let go', () => {
    const [trusted, wary] = (['soothed', 'repelled'] as const).map((ending) =>
      play('tame', shiki, wild, 1, ending),
    );
    // Either way it may stay: only longer to ask.
    expect(trusted?.captured).toBe(1);
    expect(wary?.captured).toBeGreaterThan(0.9);
    expect(trusted?.turns).toBeLessThan(wary?.turns ?? 0);
  });

  it('and the first seal helps the second', () => {
    const [trusted, wary] = (['soothed', 'repelled'] as const).map((ending) =>
      play('bind', shiki, wild, 0.5, ending),
    );
    expect(wary?.captured).toBeGreaterThan(0.6);
    expect(trusted?.captured).toBeGreaterThan(0.2);
    expect(wary?.captured).toBeGreaterThan(trusted?.captured ?? 1);
  });
});
