import { describe, expect, it } from 'vitest';
import { isSheetKey } from '../../../data/characters';
import { CAPTURE_RULES, SPELLS } from '../../../data/combat/capture';
import { ATTACKS, COMBAT_RULES, SPECIES, TEAM_SIZE } from '../../../data/combat/creatures';
import { climaxFoe } from '../../../data/climax';
import { TYPE_CHART, TYPES } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { Translator } from '../i18n/Translator';
import { ATTACK_SLOTS, TEAM_SLOTS } from '../ui/battleMenu';
import { damage, effectiveness } from './damage';
import { rollGesture } from './gestureRoll';
import type { AttackDef, SpeciesDef } from './model';

/** The least time between a gesture's start and its zone, so a player can react. */
const REACTION_MS = 300;

const isType = (id: string): boolean => Object.hasOwn(TYPES, id);
const houseSpecies = () => Object.values(SPECIES).filter((s) => s.origin.kind === 'house');

/** Checks the real combat data, so a typo shows up here, not mid-fight. */
describe('combat data', () => {
  it('has the 8 types, each with a kanji and a name in both languages', () => {
    expect(Object.keys(TYPES)).toHaveLength(8);
    for (const locale of ['fr', 'en'] as const) {
      const t = new Translator(TEXTS, locale);
      for (const type of Object.values(TYPES)) {
        expect(type.kanji).toHaveLength(1);
        expect(t.t(type.name)).not.toBe(type.name);
      }
      for (const attack of Object.values(ATTACKS)) expect(t.t(attack.name)).not.toBe(attack.name);
    }
  });

  it('names both capture spells in both languages, with one incantation for all', () => {
    for (const locale of ['fr', 'en'] as const) {
      const t = new Translator(TEXTS, locale);
      for (const spell of Object.values(SPELLS)) {
        expect(t.t(spell.name)).not.toBe(spell.name);
        // Plain letters: the pixel font has no macron (ū).
        expect(spell.incantation).toMatch(/^[A-Za-z]+$/);
      }
    }
  });

  it('makes taming slower than binding, and their morale pull opposite', () => {
    const { tame, bind, outcome } = CAPTURE_RULES;
    // Binding takes one cast; taming takes several, even at its fastest.
    expect(Math.ceil(tame.goal / tame.healthyGain)).toBeGreaterThan(1);
    expect(tame.gain).toBeLessThanOrEqual(tame.healthyGain);
    // Binding needs the creature weakened first.
    expect(bind.maxHpShare).toBeLessThan(1);
    expect(outcome.tame.morale).toBeGreaterThan(0);
    expect(outcome.bind.morale).toBeLessThan(0);
    expect(outcome.tame.loyalty).toBeGreaterThan(outcome.bind.loyalty);
  });

  it('makes a landed gesture strengthen each spell, never past its nature (#58)', () => {
    const { tame, bind } = CAPTURE_RULES;
    expect(tame.gestureFactor).toBeGreaterThan(1);
    // Taming stays several casts, even with every gesture landed.
    const fastest = Math.round(tame.healthyGain * tame.gestureFactor);
    expect(Math.ceil(tame.goal / fastest)).toBeGreaterThan(1);
    // A landed binding holds a little higher, still on a creature no longer healthy.
    expect(bind.gestureHpShare).toBeGreaterThan(bind.maxHpShare);
    expect(bind.gestureHpShare).toBeLessThanOrEqual(tame.healthyShare);
    expect(SPELLS.tame.gesture.kind).toBe('hold');
    expect(SPELLS.bind.gesture.kind).toBe('tap');
  });

  it('only names known types in the chart', () => {
    for (const [type, beats] of Object.entries(TYPE_CHART)) {
      expect(isType(type)).toBe(true);
      for (const other of beats) expect(isType(other)).toBe(true);
    }
  });

  it('gives every species a sheet, a type and at least one known attack', () => {
    for (const species of Object.values(SPECIES)) {
      expect(isSheetKey(species.sheet)).toBe(true);
      expect(isType(species.type)).toBe(true);
      expect(species.attacks.length).toBeGreaterThan(0);
      // The battle menu shows two (GAME_DESIGN.md §9.1).
      expect(species.attacks.length).toBeLessThanOrEqual(ATTACK_SLOTS);
    }
  });

  it('fits the team in the battle grid, where the player picks who comes out (#159)', () => {
    // GAME_DESIGN.md §5.4: 4 creatures, the shiki included.
    expect(TEAM_SIZE).toBe(4);
    expect(TEAM_SIZE).toBeLessThanOrEqual(TEAM_SLOTS);
  });

  it('has the 6 species of year 1, the 3 of year 2, the 3 of years 3 to 6 (docs/bestiary.md)', () => {
    const origins = Object.fromEntries(
      Object.entries(SPECIES).map(([id, species]) => [id, species.origin]),
    );
    expect(origins).toEqual({
      aobi: { kind: 'house' },
      kawaro: { kind: 'house' },
      takoro: { kind: 'house' },
      hayute: { kind: 'wild', rank: 1 },
      iwabe: { kind: 'wild', rank: 1 },
      kuromoya: { kind: 'wild', rank: 5 },
      tadoro: { kind: 'wild', rank: 2 },
      teruga: { kind: 'wild', rank: 2 },
      tsuzumo: { kind: 'wild', rank: 2 },
      isabi: { kind: 'wild', rank: 3 },
      tsuyuma: { kind: 'wild', rank: 3 },
      hamatsu: { kind: 'wild', rank: 3 },
      okuro: { kind: 'wild', rank: 4 },
      taruhi: { kind: 'wild', rank: 4 },
      obiko: { kind: 'wild', rank: 4 },
      yudaki: { kind: 'wild', rank: 4 },
      shinro: { kind: 'wild', rank: 5 },
      yurazu: { kind: 'wild', rank: 6 },
      hanobu: { kind: 'wild', rank: 5 },
      oboroga: { kind: 'wild', rank: 5 },
      madeka: { kind: 'wild', rank: 5 },
      miagero: { kind: 'wild', rank: 7 },
      sagibi: { kind: 'wild', rank: 6 },
      ikunagi: { kind: 'wild', rank: 6 },
      kiriami: { kind: 'wild', rank: 6 },
      shojime: { kind: 'wild', rank: 7 },
      usukemu: { kind: 'wild', rank: 7 },
    });
    expect([SPECIES.aobi, SPECIES.kawaro, SPECIES.takoro].map((s) => s.type)).toEqual([
      'fire',
      'water',
      'forest',
    ]);
    expect([SPECIES.hayute, SPECIES.iwabe, SPECIES.kuromoya].map((s) => s.type)).toEqual([
      'wind',
      'rock',
      'darkness',
    ]);
    // The soul's circle comes in with year 2; none is of a shiki's type.
    expect([SPECIES.tadoro, SPECIES.teruga, SPECIES.tsuzumo].map((s) => s.type)).toEqual([
      'spirit',
      'light',
      'wind',
    ]);
  });

  it('names each species in plain letters, the same in every language', () => {
    // An invented name, not a text key; the pixel font has no macron.
    for (const species of Object.values(SPECIES)) expect(species.name).toMatch(/^[A-Z][a-z]+$/);
  });

  it('gives each species attacks of its own type', () => {
    for (const species of Object.values(SPECIES)) {
      for (const id of species.attacks) expect(ATTACKS[id].type).toBe(species.type);
    }
  });

  it('gives every house species, so any shiki, two attacks with two different gestures', () => {
    for (const species of houseSpecies()) {
      const kinds = species.attacks.map((id) => ATTACKS[id].gesture.kind);
      expect(new Set(kinds).size, species.name).toBe(2);
    }
  });

  it('keeps the house species fair to each other', () => {
    const [first, ...others] = houseSpecies().map((s) => ({
      hp: s.hp,
      attack: s.attack,
      defense: s.defense,
      power: s.attacks.reduce((sum, id) => sum + ATTACKS[id].power, 0),
    }));
    for (const other of others) expect(other).toEqual(first);
  });

  it('lets any shiki outlast a wild creature of rank 1 or 2, with no gesture landed', () => {
    type Fighter = (typeof SPECIES)[keyof typeof SPECIES];
    // Plain hits, full damage (no spread), until the other drops: the shiki with its
    // weakest attack, the wild creature with its strongest.
    const hitsToDown = (from: Fighter, to: Fighter, pick: (...n: number[]) => number): number => {
      const best = pick(
        ...from.attacks.map((id) =>
          damage(
            {
              power: ATTACKS[id].power,
              attack: from.attack,
              defense: to.defense,
              effectiveness: effectiveness(ATTACKS[id].type, to.type, TYPE_CHART, COMBAT_RULES),
              amplified: false,
              parried: false,
              through: 1,
              roll: 0,
            },
            COMBAT_RULES,
          ),
        ),
      );
      return Math.ceil(to.hp / best);
    };
    for (const shiki of houseSpecies()) {
      for (const wild of [SPECIES.hayute, SPECIES.iwabe]) {
        // Strictly fewer hits: the shiki also strikes first, so a missed gesture or two still wins.
        expect(hitsToDown(shiki, wild, Math.min), `${shiki.name} vs ${wild.name}`).toBeLessThan(
          hitsToDown(wild, shiki, Math.max),
        );
      }
      for (const wild of [SPECIES.tadoro, SPECIES.teruga, SPECIES.tsuzumo]) {
        // Harder: as many hits at worst, and the shiki strikes first.
        expect(
          hitsToDown(shiki, wild, Math.min),
          `${shiki.name} vs ${wild.name}`,
        ).toBeLessThanOrEqual(hitsToDown(wild, shiki, Math.max));
      }
    }
  });

  it('makes the wild creatures of ranks 1 and 2 weaker than a shiki, and the lost yokai stronger', () => {
    for (const shiki of houseSpecies()) {
      const rank1 = [SPECIES.hayute, SPECIES.iwabe];
      const rank2 = [SPECIES.tadoro, SPECIES.teruga, SPECIES.tsuzumo];
      for (const wild of [...rank1, ...rank2]) expect(wild.hp).toBeLessThan(shiki.hp);
      // Rank 2 hits harder than rank 1, and is no softer.
      for (const wild of rank2)
        expect(wild.attack * wild.hp).toBeGreaterThan(
          Math.max(...rank1.map((weak) => weak.attack * weak.hp)),
        );
      expect(SPECIES.kuromoya.hp).toBeGreaterThan(shiki.hp);
      expect(SPECIES.kuromoya.attack).toBeGreaterThan(shiki.attack);
    }
  });

  it('keeps the three creatures of the coast fair to the three shiki (#354)', () => {
    const coast = [SPECIES.isabi, SPECIES.tsuyuma, SPECIES.hamatsu];
    // One a type of the triangle, as strong as each other.
    expect(coast.map(({ type }) => type)).toEqual(houseSpecies().map(({ type }) => type));
    const strength = coast.map(({ hp, attack, defense, attacks }) => ({
      hp,
      attack,
      defense,
      power: attacks.map((id) => ATTACKS[id].power),
    }));
    for (const other of strength) expect(other).toEqual(strength[0]);
    // So every shiki beats one, fears one, and meets its like.
    for (const shiki of houseSpecies()) {
      const met = coast.map((wild) =>
        effectiveness(shiki.type, wild.type, TYPE_CHART, COMBAT_RULES),
      );
      expect([...met].sort()).toEqual([COMBAT_RULES.weak, 1, COMBAT_RULES.strong]);
    }
    // Harder than those of the fields, weaker than a shiki.
    for (const wild of coast) {
      expect(wild.hp).toBeLessThan(SPECIES.aobi.hp);
      expect(wild.attack * wild.hp).toBeGreaterThan(SPECIES.teruga.attack * SPECIES.teruga.hp);
    }
  });

  it('keeps the creatures of the pass fair to the three shiki (#393)', () => {
    const pass = [SPECIES.taruhi, SPECIES.obiko, SPECIES.yudaki];
    // The two that no type favours are as strong as each other.
    const { hp, attack, defense } = SPECIES.taruhi;
    expect(SPECIES.obiko).toMatchObject({ hp, attack, defense });
    // Rock beats two shiki of the three: it strikes softer, and lasts longer.
    expect(SPECIES.yudaki.attack).toBeLessThan(attack);
    expect(SPECIES.yudaki.hp).toBeGreaterThan(hp);
    // All hit as hard.
    for (const { attacks } of pass)
      expect(attacks.map((id) => ATTACKS[id].power)).toEqual(
        SPECIES.taruhi.attacks.map((id) => ATTACKS[id].power),
      );
    // Two of the three, like Okuro, treat every shiki alike.
    const shiki = houseSpecies();
    for (const wild of [SPECIES.taruhi, SPECIES.obiko, SPECIES.okuro])
      for (const { type } of shiki) {
        expect(effectiveness(type, wild.type, TYPE_CHART, COMBAT_RULES)).toBe(1);
        expect(effectiveness(wild.type, type, TYPE_CHART, COMBAT_RULES)).toBe(1);
      }
    // A little harder than the coast, Yudaki against those rock beats; Okuro, a little harder still.
    const strengthOf = ({ hp, attack }: SpeciesDef) => hp * attack;
    for (const [wild, edge] of [
      [SPECIES.taruhi, 1],
      [SPECIES.obiko, 1],
      [SPECIES.yudaki, COMBAT_RULES.strong],
    ] as const) {
      expect(strengthOf(wild) * edge).toBeGreaterThan(strengthOf(SPECIES.isabi));
      expect(strengthOf(wild) * edge).toBeLessThan(strengthOf(SPECIES.okuro));
    }
    // In the team, he is worth a shiki, not the wolf of that night.
    expect(SPECIES.okuro.attack).toBeLessThanOrEqual(SPECIES.aobi.attack);
    expect(climaxFoe('year2', 'ardemont').hp).toBeGreaterThan(SPECIES.okuro.hp * 2);
  });

  it('keeps the creatures of the cherry valley fair to the three shiki (#453)', () => {
    const { hanobu, oboroga, madeka, shinro, taruhi } = SPECIES;
    // The two that no type favours are as strong as each other.
    const { hp, attack, defense } = oboroga;
    expect(madeka).toMatchObject({ hp, attack, defense });
    // Wind beats one shiki, and fears the two others: it strikes softer, and lasts longer.
    expect(hanobu.attack).toBeLessThan(attack);
    expect(hanobu.hp).toBeGreaterThan(hp);
    for (const { attacks } of [hanobu, madeka])
      expect(attacks.map((id) => ATTACKS[id].power)).toEqual(
        oboroga.attacks.map((id) => ATTACKS[id].power),
      );
    for (const wild of [oboroga, madeka, shinro])
      for (const { type } of houseSpecies()) {
        expect(effectiveness(type, wild.type, TYPE_CHART, COMBAT_RULES)).toBe(1);
        expect(effectiveness(wild.type, type, TYPE_CHART, COMBAT_RULES)).toBe(1);
      }
    // Harder than the pass.
    const strengthOf = (species: SpeciesDef) => species.hp * species.attack;
    for (const wild of [oboroga, madeka, shinro])
      expect(strengthOf(wild)).toBeGreaterThan(strengthOf(taruhi));
    expect(strengthOf(hanobu) * COMBAT_RULES.strong).toBeGreaterThan(strengthOf(taruhi));
    // In the team, Shinro is worth a shiki, not the dream of that night.
    expect(shinro.attack).toBeLessThanOrEqual(SPECIES.aobi.attack);
    expect(climaxFoe('year3', 'ardemont')).toMatchObject({ hp: 100, attack: 22, defense: 11 });
  });

  it('keeps the creatures of the bottom of the sea fair to the three shiki (#500)', () => {
    const { sagibi, ikunagi, kiriami, yurazu, oboroga, aobi } = SPECIES;
    const { hp, attack, defense } = sagibi;
    expect(kiriami).toMatchObject({ hp, attack, defense });
    // Water and rock beat some shiki: they strike softer, and last longer.
    for (const wild of [ikunagi, yurazu]) {
      expect(wild.attack).toBeLessThan(attack);
      expect(wild.hp).toBeGreaterThan(hp);
    }
    for (const wild of [sagibi, kiriami])
      for (const { type } of houseSpecies()) {
        expect(effectiveness(type, wild.type, TYPE_CHART, COMBAT_RULES)).toBe(1);
        expect(effectiveness(wild.type, type, TYPE_CHART, COMBAT_RULES)).toBe(1);
      }
    // Harder than the valley, and none worth more than a shiki in the team.
    const strengthOf = (species: SpeciesDef) => species.hp * species.attack;
    for (const wild of [sagibi, kiriami])
      expect(strengthOf(wild)).toBeGreaterThan(strengthOf(oboroga));
    for (const wild of [ikunagi, yurazu])
      expect(strengthOf(wild) * COMBAT_RULES.strong).toBeGreaterThan(strengthOf(oboroga));
    for (const wild of [sagibi, kiriami, ikunagi, yurazu])
      expect(wild.attack).toBeLessThanOrEqual(aobi.attack);
    // The year 4 climax has not moved.
    expect(climaxFoe('year4', 'sagemer')).toMatchObject({ hp: 100, attack: 22, defense: 10 });
  });

  it('keeps the creatures of the empty school fair to the three shiki (#550)', () => {
    const { shojime, usukemu, miagero, sagibi, ikunagi, aobi } = SPECIES;
    // Spirit and darkness beat no shiki, and none beats them.
    for (const wild of [shojime, miagero])
      for (const { type } of houseSpecies()) {
        expect(effectiveness(type, wild.type, TYPE_CHART, COMBAT_RULES)).toBe(1);
        expect(effectiveness(wild.type, type, TYPE_CHART, COMBAT_RULES)).toBe(1);
      }
    // Fire beats one of them: it strikes softer, and lasts longer.
    expect(usukemu.attack).toBeLessThan(shojime.attack);
    expect(usukemu.hp).toBeGreaterThan(shojime.hp);
    // Harder than the bottom of the sea, and none worth more than a shiki in the team.
    const strengthOf = (species: SpeciesDef) => species.hp * species.attack;
    for (const wild of [shojime, miagero]) {
      expect(strengthOf(wild)).toBeGreaterThan(strengthOf(sagibi));
      expect(wild.attack).toBeLessThanOrEqual(aobi.attack);
    }
    expect(strengthOf(usukemu)).toBeGreaterThan(strengthOf(ikunagi));
    // The year 5 climax has not moved, nor what it looked like.
    expect(climaxFoe('year5', 'sagemer')).toMatchObject({
      sheet: 'miageroTall',
      hp: 112,
      attack: 21,
      defense: 10,
    });
  });

  it('puts every timing target inside its gesture', () => {
    const taps = [
      COMBAT_RULES.parryGesture,
      ...Object.values(ATTACKS).map((a) => a.gesture),
    ].flatMap((g) => (g.kind === 'tap' ? [g] : []));
    for (const g of taps) expect(g.targetMs + g.toleranceMs).toBeLessThan(g.durationMs);
  });

  it('keeps every bar running forwards: tempo above 0, variance below 1', () => {
    for (const species of Object.values(SPECIES)) {
      const tempo = 'tempo' in species ? species.tempo : 1;
      expect(tempo, species.name).toBeGreaterThan(0);
    }
    for (const [id, attack] of Object.entries(ATTACKS)) {
      const variance = (attack as AttackDef).variance ?? { position: 0, speed: 0 };
      for (const share of [variance.position, variance.speed]) {
        expect(share, id).toBeGreaterThanOrEqual(0);
        expect(share, id).toBeLessThan(1);
      }
    }
  });

  it('leaves time to react to every gesture, however it is rolled', () => {
    // The draws at their extremes, in every order: speed first, then place.
    const ends = [0, 0.9999];
    const draws = ends.flatMap((speed) => ends.map((place) => [speed, place]));
    for (const species of Object.values(SPECIES)) {
      for (const id of species.attacks) {
        const attack: AttackDef = ATTACKS[id];
        const tune = { variance: attack.variance, tempo: 'tempo' in species ? species.tempo : 1 };
        // Its own attack, and the parry against it.
        for (const base of [attack.gesture, COMBAT_RULES.parryGesture]) {
          for (const [speed = 0, place = 0] of draws) {
            const values = [speed, place];
            const random = () => values.shift() ?? 0;
            const g = rollGesture(base, tune, random, COMBAT_RULES.holdBarSpan);
            if (g.kind === 'tap') {
              expect(g.targetMs - g.toleranceMs, `${id}`).toBeGreaterThanOrEqual(REACTION_MS);
              // Strictly inside: a zone flush with the end was cut short by the clamp.
              expect(g.targetMs + g.toleranceMs, `${id}`).toBeLessThan(g.durationMs);
            } else {
              expect(g.minMs, `${id}`).toBeGreaterThanOrEqual(REACTION_MS);
              expect(g.maxMs, `${id}`).toBeLessThan(g.timeoutMs);
              expect(g.maxMs, `${id}`).toBeLessThan(g.barMs ?? 0);
            }
          }
        }
      }
    }
  });
});
