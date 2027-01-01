import { describe, expect, it } from 'vitest';
import {
  ATTACKS,
  COMBAT_RULES,
  SPECIES,
  type AttackId,
  type SpeciesId,
} from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { DIALOGUES } from '../../../data/dialogues';
import {
  DUEL_IDS,
  DUELS,
  duelAlly,
  duelists,
  duelOf,
  fieldOf,
  leaningOf,
  type DuelDef,
  type DuelId,
  type Leaning,
} from '../../../data/duels';
import { HOUSE_IDS, shikiOf, type HouseId } from '../../../data/houses';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import { Battle } from './Battle';
import { damage, effectiveness } from './damage';
import type { CaptureMethod, SpeciesDef } from './model';

/** The duel's team against the player's house, as the battle puts it together. */
const teamOf = fieldOf;

/** The same draws at each run: a test that changes its mind proves nothing. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

describe('the duels', () => {
  it('open on the rival’s shiki: never the player’s, always one the player’s type beats', () => {
    for (const house of HOUSE_IDS) {
      const [first] = teamOf('rivalYear1', house);
      const player = SPECIES[shikiOf(house)];
      expect(first).toBeDefined();
      if (first === undefined) return;
      expect(first).not.toBe(shikiOf(house));
      expect(TYPE_CHART[player.type]).toContain(SPECIES[first].type);
    }
  });

  it('field only wild creatures behind the shiki, within the year’s rank', () => {
    for (const id of DUEL_IDS) {
      const { team }: DuelDef = DUELS[id];
      for (const species of Object.values(team).flat()) {
        const { origin } = SPECIES[species];
        expect(origin.kind, species).toBe('wild');
        if (origin.kind === 'wild') expect(origin.rank).toBeLessThanOrEqual(DUELS[id].year);
      }
    }
  });

  it('never field a type strong against the player’s shiki (docs/rival.md)', () => {
    for (const id of DUEL_IDS) {
      for (const house of HOUSE_IDS) {
        const player = SPECIES[shikiOf(house)].type;
        // As it fights: one gone over to darkness has lost its own type.
        for (const way of ['light', 'dark'] as const) {
          for (const foe of duelists(DUELS[id], teamOf(id, house, way), way)) {
            expect(TYPE_CHART[foe.type] ?? [], `${id}: ${foe.name} vs ${house}`).not.toContain(
              player,
            );
          }
        }
      }
    }
  });

  it('can be won by any shiki with no gesture landed, the foe striking its hardest', () => {
    // The shiki's weakest attack, never amplified, against each foe's strongest, never parried.
    const hit = (from: SpeciesDef, to: SpeciesDef, pick: (...n: number[]) => number): number =>
      pick(
        ...from.attacks.map((a) => {
          const attack = ATTACKS[a as AttackId];
          const factor = effectiveness(attack.type, to.type, TYPE_CHART, COMBAT_RULES);
          const base = {
            power: attack.power,
            attack: from.attack,
            defense: to.defense,
            effectiveness: factor,
            amplified: false,
            parried: false,
            through: 1,
          };
          // roll 0 is the full damage, just under 1 the least.
          return damage({ ...base, roll: pick === Math.min ? 0.999 : 0 }, COMBAT_RULES);
        }),
      );
    // The first year's: a beginner's duel.
    for (const id of ['rivalYear1'] as const) {
      for (const house of HOUSE_IDS) {
        const shiki = SPECIES[shikiOf(house)];
        let taken = 0;
        for (const foe of duelists(DUELS[id], teamOf(id, house))) {
          const turns = Math.ceil(foe.hp / hit(shiki, foe, Math.min));
          // The foe strikes back after every hit but the last.
          taken += (turns - 1) * hit(foe, shiki, Math.max);
        }
        expect(taken, `${id} vs ${house}`).toBeLessThan(shiki.hp);
      }
    }
  });

  /** Share of duels won, and how many of the team are down, by share of landed gestures. */
  const play = (
    id: DuelId,
    house: HouseId,
    team: readonly SpeciesId[],
    skill: number,
    leaning: Leaning = 'light',
    taken: CaptureMethod | null = null,
  ) => {
    const random = seeded(7);
    const ally = duelAlly(id);
    const [young] = ally === null ? [] : teamOf(ally.duel, house);
    const gesture = () => (random() < skill ? 'success' : 'miss');
    let [won, down] = [0, 0];
    for (let n = 0; n < 200; n++) {
      const battle = new Battle({
        team: [
          ...[shikiOf(house), ...team].map((mate) => SPECIES[mate]),
          ...(ally === null || young === undefined
            ? []
            : [{ ...SPECIES[young], ...ally.strength }]),
        ],
        opponent: {
          kind: 'duel',
          team: duelists(DUELS[id], teamOf(id, house, leaning), leaning, taken),
        },
        attacks: ATTACKS,
        chart: TYPE_CHART,
        rules: COMBAT_RULES,
        capture: CAPTURE_RULES,
        year: DUELS[id].year,
        random,
      });
      const phase = () => battle.phase;
      while (phase() !== 'won' && phase() !== 'lost') {
        if (phase() === 'choose') {
          const powers = battle.playerAttacks.map((attack) => attack.power);
          battle.choose(powers.indexOf(Math.max(...powers)));
          battle.resolveAttack(gesture());
        } else if (phase() === 'defend') {
          if (battle.knows !== null) battle.recognise();
          if (phase() === 'defend') battle.resolveDefense(gesture());
        } else if (phase() === 'next') battle.nextFoe();
        else battle.sendIn(battle.team.findIndex((_, i) => battle.maySwitchTo(i)));
      }
      if (phase() === 'won') won++;
      down += battle.team.filter((mate) => mate.hp === 0).length;
    }
    return { won: won / 200, down: down / 200 };
  };

  it('of year 2, his shiki alone still makes a real duel against a team', () => {
    const mates = ['hayute', 'teruga', 'iwabe'] as const;
    for (const house of HOUSE_IDS) {
      expect(teamOf('rivalYear2', house)).toHaveLength(1);
      // Four who land one gesture in two: won, with one or two down at least.
      const team = play('rivalYear2', house, mates, 0.5);
      expect(team.won, house).toBeGreaterThan(0.7);
      expect(team.down, house).toBeGreaterThan(1);
      // The numbers alone do not win it, and a good hand does with two.
      expect(play('rivalYear2', house, mates, 0).won, house).toBeLessThan(0.2);
      expect(play('rivalYear2', house, mates.slice(0, 1), 0.85).won, house).toBeGreaterThan(0.5);
    }
  });

  it('of year 3, a whole team at last: the last of it of the player’s own type (#357)', () => {
    const mates = ['tadoro', 'teruga', 'tsuzumo'] as const;
    for (const house of HOUSE_IDS) {
      const team = teamOf('rivalYear3', house);
      expect(team).toHaveLength(3);
      expect(SPECIES[team[2] ?? 'aobi'].type).toBe(SPECIES[shikiOf(house)].type);
      const met = play('rivalYear3', house, mates, 0.5);
      expect(met.won, house).toBeGreaterThan(0.7);
      expect(met.down, house).toBeGreaterThan(1);
      expect(play('rivalYear3', house, mates, 0).won, house).toBeLessThan(0.2);
      expect(play('rivalYear3', house, mates.slice(0, 1), 0.85).won, house).toBeGreaterThan(0.5);
    }
  });

  it('of the exam of year 3, Sensei Hoshi without a shiki, a fair fight for each house (#428)', () => {
    const mates = ['tadoro', 'teruga', 'isabi'] as const;
    for (const house of HOUSE_IDS) {
      expect(teamOf('senseiYear3', house)).toHaveLength(3);
      const met = play('senseiYear3', house, mates, 0.5);
      expect(met.won, house).toBeGreaterThan(0.7);
      expect(met.down, house).toBeGreaterThan(1.5);
      expect(play('senseiYear3', house, mates, 0).won, house).toBeLessThan(0.2);
      expect(play('senseiYear3', house, mates.slice(0, 2), 0.85).won, house).toBeGreaterThan(0.6);
    }
  });

  it('of year 4, four against four, in front of the children (#392)', () => {
    const mates = ['tadoro', 'teruga', 'isabi'] as const;
    for (const house of HOUSE_IDS) {
      const team = teamOf('rivalYear4', house);
      expect(team).toHaveLength(4);
      expect(SPECIES[team[3] ?? 'aobi'].type).toBe(SPECIES[shikiOf(house)].type);
      const met = play('rivalYear4', house, mates, 0.5);
      expect(met.won, house).toBeGreaterThan(0.7);
      expect(met.down, house).toBeGreaterThan(1);
      expect(play('rivalYear4', house, mates, 0).won, house).toBeLessThan(0.2);
      expect(play('rivalYear4', house, mates.slice(0, 2), 0.85).won, house).toBeGreaterThan(0.5);
    }
  });

  it.each(['light', 'dark'] as const)(
    'of year 5, five of his, the last as he sways: %s (#459)',
    (way) => {
      const mates = ['tadoro', 'teruga', 'isabi'] as const;
      for (const house of HOUSE_IDS) {
        const team = teamOf('rivalYear5', house, way);
        expect(team).toHaveLength(5);
        expect(team.slice(0, 4)).toEqual(teamOf('rivalYear4', house));
        expect(team[4]).toBe(way === 'light' ? 'madeka' : 'oboroga');
        const met = play('rivalYear5', house, mates, 0.5, way);
        expect(met.won, house).toBeGreaterThan(0.7);
        expect(met.down, house).toBeGreaterThan(1);
        expect(play('rivalYear5', house, mates, 0, way).won, house).toBeLessThan(0.2);
        expect(play('rivalYear5', house, mates.slice(0, 2), 0.85, way).won, house).toBeGreaterThan(
          0.5,
        );
      }
    },
  );

  it.each(['light', 'dark'] as const)(
    'of year 6, five again, three bound or none: %s (#506)',
    (way) => {
      const mates = ['tadoro', 'teruga', 'isabi'] as const;
      for (const house of HOUSE_IDS) {
        const field = teamOf('rivalYear6', house, way);
        const team = duelists(DUELS.rivalYear6, field, way);
        expect(team).toHaveLength(5);
        // Never his shiki.
        expect(team[0]?.bound).toBeUndefined();
        expect(team.filter(({ bound }) => bound)).toHaveLength(way === 'light' ? 3 : 0);
        const dark = team.filter((mate) => mate.dark);
        expect(dark).toHaveLength(way === 'light' ? 1 : 0);
        for (const mate of dark) expect(mate).toMatchObject({ bound: true, type: 'darkness' });
        // Something to say of each.
        expect(DUELS.rivalYear6.banter[way]).toHaveLength(5);
        const met = play('rivalYear6', house, mates, 0.5, way);
        expect(met.won, house).toBeGreaterThan(0.7);
        expect(met.down, house).toBeGreaterThan(1);
        expect(play('rivalYear6', house, mates, 0, way).won, house).toBeLessThan(0.2);
        expect(play('rivalYear6', house, mates.slice(0, 2), 0.85, way).won, house).toBeGreaterThan(
          0.5,
        );
      }
    },
  );

  it.each(['light', 'dark'] as const)(
    'of year 7, five, his shiki last of all: %s (#557)',
    (way) => {
      const mates = ['tadoro', 'teruga', 'isabi'] as const;
      for (const house of HOUSE_IDS) {
        const field = teamOf('rivalYear7', house, way);
        const team = duelists(DUELS.rivalYear7, field, way);
        expect(team).toHaveLength(5);
        expect(field[4]).toBe(teamOf('rivalYear1', house)[0]);
        expect(team[4]).toMatchObject(DUELS.rivalYear7.grown);
        expect(team[4]?.bound).toBeUndefined();
        expect(field[3]).toBe(way === 'light' ? 'madeka' : 'oboroga');
        expect(team[3]).toMatchObject({ hp: DUELS.rivalYear7.swayed[way].hp });
        expect(team.filter(({ bound }) => bound)).toHaveLength(way === 'light' ? 3 : 0);
        const met = play('rivalYear7', house, mates, 0.5, way);
        expect(met.won, house).toBeGreaterThan(0.7);
        expect(met.down, house).toBeGreaterThan(1);
        expect(play('rivalYear7', house, mates, 0, way).won, house).toBeLessThan(0.2);
        expect(play('rivalYear7', house, mates.slice(0, 2), 0.85, way).won, house).toBeGreaterThan(
          0.5,
        );
      }
    },
  );

  it('of Sensei Hoshi, four bound, Ren’s shiki beside the player’s (#556)', () => {
    const mates = ['tadoro', 'teruga'] as const;
    for (const house of HOUSE_IDS) {
      const field = teamOf('senseiYear7', house);
      // No shiki of his own; the last is the one of the first exam, gone over to darkness.
      expect(field).toHaveLength(4);
      expect(field[3]).toBe('hayute');
      const team = duelists(DUELS.senseiYear7, field);
      expect(team.every(({ bound }) => bound)).toBe(true);
      expect(team.map(({ dark }) => dark === true)).toEqual([false, false, false, true]);
      const met = play('senseiYear7', house, mates, 0.5);
      expect(met.won, house).toBeGreaterThan(0.7);
      expect(met.down, house).toBeGreaterThan(1);
      expect(play('senseiYear7', house, mates, 0).won, house).toBeLessThan(0.2);
      expect(play('senseiYear7', house, mates.slice(0, 1), 0.85).won, house).toBeGreaterThan(0.5);
    }
  });

  it('has the one of the first exam hold its first blow back, if it was tamed then (#556)', () => {
    const first = (taken: CaptureMethod | null) => {
      const team = duelists(DUELS.senseiYear7, teamOf('senseiYear7', 'ardemont'), 'light', taken);
      const battle = new Battle({
        team: [{ ...SPECIES.aobi, attack: 1 }],
        opponent: { kind: 'duel', team: team.slice(3) },
        attacks: ATTACKS,
        chart: TYPE_CHART,
        rules: COMBAT_RULES,
        capture: CAPTURE_RULES,
        year: 7,
        random: () => 0.5,
      });
      battle.choose(0);
      battle.resolveAttack('miss');
      return battle;
    };
    const tamed = first('tame');
    expect(tamed.knows).toBe('tame');
    tamed.recognise();
    expect(tamed.phase).toBe('choose');
    // Once only.
    tamed.choose(0);
    tamed.resolveAttack('miss');
    expect([tamed.phase, tamed.knows]).toEqual(['defend', null]);

    const held = first('bind');
    held.recognise();
    expect([held.phase, held.knows]).toEqual(['defend', null]);
    // A save that never kept it: nobody says a word of it.
    expect(first(null).knows).toBeNull();
  });

  it('take a morale that leans nowhere for a light one (#459)', () => {
    expect([-3, 0, 4].map(leaningOf)).toEqual(['dark', 'light', 'light']);
  });

  it('challenge with answers, `accept` among them, and talk after it with no answer', () => {
    for (const id of DUEL_IDS) {
      const duel = DUELS[id];
      const choices = DIALOGUES[duel.challenge].choices;
      expect(choices?.[duel.accept], id).toBeDefined();
      for (const after of [duel.declined, duel.won, duel.lost, duel.done]) {
        expect('choices' in DIALOGUES[after], after).toBe(false);
      }
    }
  });

  it('are found by their challenger’s zone and name, and only there', () => {
    for (const id of DUEL_IDS) {
      const { zone, npc, exam, byAct }: DuelDef = DUELS[id];
      // An exam's is brought by the exam, an act's by the act, never by talking.
      const talked = exam !== true && byAct !== true;
      expect(duelOf(zone, npc, DUELS[id].year)).toBe(talked ? id : null);
      expect(duelOf(zone, `${npc}-not`, DUELS[id].year)).toBeNull();
      expect(duelOf(zone, npc, 7)).toBeNull();
    }
  });

  it('name their challenger in every language', () => {
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      for (const id of DUEL_IDS) expect(t.t(DUELS[id].name)).not.toBe(DUELS[id].name);
    }
  });
});
