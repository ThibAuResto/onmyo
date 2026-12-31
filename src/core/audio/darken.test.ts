import { describe, expect, it } from 'vitest';
import { SCORE_IDS, SCORES, type ScoreId } from '../../../data/music/scores';
import { TRACK_IDS, trackIn } from '../../../data/music/tracks';
import { darken, type Mood } from './darken';
import { barsOf, notesOf, type Score } from './synth';

const PIECE: Score = {
  bpm: 80,
  beatsPerBar: 2,
  reverb: 0.2,
  parts: [
    {
      instrument: 'koto',
      level: -18,
      pan: 0,
      patterns: { a: 'E4/1 C4+G4/1', b: 'B3/2' },
      order: 'a a a b',
    },
    { instrument: 'taiko', level: -30, pan: 0, patterns: { a: 'A1/2' }, order: 'a . a .' },
  ],
};
const MOOD: Mood = {
  bpm: 60,
  lower: 2,
  flat: ['E'],
  rests: { every: 4, of: ['koto'] },
  reverb: 0.4,
  added: [],
};

describe('darken (#385)', () => {
  const dark = darken(PIECE, MOOD);

  it('lowers the tune across the octave, closes its scale, and leaves the drums', () => {
    expect(dark.parts[0]?.patterns).toEqual({ a: 'C#4/1 Bb3+F4/1' });
    expect(dark.parts[1]?.patterns).toEqual({ a: 'A1/2' });
  });

  it('slows down, and falls silent now and then, in as many bars', () => {
    expect(dark.bpm).toBe(60);
    expect(dark.parts[0]?.order).toBe('a a a .');
    expect(barsOf(dark)).toBe(barsOf(PIECE));
    for (const part of dark.parts) expect(() => notesOf(part, 2)).not.toThrow();
  });
});

const LAST_YEAR = [
  'themeLast',
  'indoorsLast',
  'nightLast',
  'coastLast',
  'coastBare',
  'lesson',
  'eve',
  'sevenYears',
  'lullaby',
  'battleLast',
  'machiyoi',
  'released',
  'stayed',
] as const satisfies readonly ScoreId[];

describe('the music of each year (#385)', () => {
  it('is what it was for three years', () => {
    for (const year of [1, 2, 3])
      for (const id of TRACK_IDS) expect(trackIn(year, id), `${year} ${id}`).toBe(id);
  });

  it('is darker everywhere outside a fight in year 4', () => {
    for (const id of ['theme', 'indoors', 'woods', 'fields', 'coast', 'night'] as const) {
      expect(trackIn(4, id)).toBe(`${id}Winter`);
      expect(SCORE_IDS).toContain(`${id}Winter`);
    }
  });

  it('blossoms at the school in year 5, then sinks everywhere once the year has turned (#447)', () => {
    expect(trackIn(5, 'theme')).toBe('themeSpring');
    expect(trackIn(5, 'woods')).toBe('woodsWinter');
    expect(trackIn(5, 'battle')).toBe('battle');
    for (const id of ['theme', 'indoors', 'woods', 'fields', 'coast', 'night', 'battle'] as const) {
      expect(trackIn(5, id, true)).toBe(`${id}Rain`);
      expect(trackIn(4, id, true)).toBe(trackIn(4, id));
    }
  });

  it('stops the sea and the school in year 6, and starts from year 5 elsewhere (#494)', () => {
    expect(trackIn(6, 'theme')).toBe('themeStill');
    expect(trackIn(6, 'theme', true)).toBe('themeBare');
    expect(trackIn(6, 'coast')).toBe('seabed');
    for (const id of ['indoors', 'night', 'battle'] as const) {
      expect(trackIn(6, id)).toBe(`${id}Still`);
      expect(trackIn(6, id, true)).toBe(`${id}Still`);
    }
    for (const id of ['woods', 'fields'] as const) expect(trackIn(6, id)).toBe(`${id}Rain`);
  });

  it('has nothing left of the year before in year 7, and less once it has turned (#544)', () => {
    for (const id of ['theme', 'indoors', 'coast', 'night', 'battle'] as const)
      expect(trackIn(7, id)).toBe(`${id}Last`);
    expect(trackIn(7, 'coast', true)).toBe('coastBare');
    expect(trackIn(7, 'theme', true)).toBe('themeLast');
  });

  it('is slower in year 7 than in year 6, piece after piece (#544)', () => {
    for (const [last, before] of [
      ['themeLast', 'themeStill'],
      ['indoorsLast', 'indoorsStill'],
      ['nightLast', 'nightStill'],
      ['coastLast', 'seabed'],
      ['coastBare', 'coastLast'],
      ['eve', 'wishes'],
      ['battleLast', 'battleStill'],
      ['machiyoi', 'lastGuardian'],
    ] as const)
      expect(SCORES[last].bpm, last).toBeLessThan(SCORES[before].bpm);
  });

  it('holds no note low enough to crackle, nor a flute on its own, in year 7 (#544)', () => {
    for (const id of LAST_YEAR) {
      const score: Score = SCORES[id];
      const bars = (part: Score['parts'][number]): string[] => part.order.trim().split(/\s+/);
      for (const part of score.parts) {
        if (part.instrument === 'pad')
          for (const { frequency } of notesOf(part, score.beatsPerBar))
            expect(frequency, id).toBeGreaterThan(61);
        if (part.instrument !== 'flute') continue;
        expect(score.breath, id).toBeLessThanOrEqual(0.33);
        bars(part).forEach((bar, i) => {
          if (bar === '.') return;
          const under = score.parts.filter((other) => other !== part && bars(other)[i] !== '.');
          expect(under.length, `${id}, bar ${i + 1}`).toBeGreaterThan(0);
        });
      }
    }
  });

  it('gives the air its last note back in the two endings, and nowhere else (#544)', () => {
    const last = (id: ScoreId, instrument: string): string | undefined => {
      const score: Score = SCORES[id];
      const part = score.parts.find((one) => one.instrument === instrument);
      const bar =
        part?.order
          .trim()
          .split(/\s+/)
          .filter((name) => name !== '.')
          .at(-1) ?? '';
      return part?.patterns[bar];
    };
    expect(last('released', 'flute')).toBe('D4/3 -/1');
    // From below: the strings, once the flute has given up.
    expect(last('stayed', 'koto')).toBe('D3/4');
    expect(last('stayed', 'flute')).not.toContain('D4');
    const school: Score = SCORES.themeLast;
    const sunkLast = /(^| )C[34]\/[34]/;
    for (const part of school.parts)
      if (part.instrument === 'flute')
        for (const bar of Object.values(part.patterns)) expect(bar).not.toMatch(sunkLast);
  });

  it('keeps the last note of the school for the door (#447)', () => {
    const notes = (id: ScoreId): readonly string[] => {
      const air: Score = SCORES[id];
      const flute = air.parts.find(({ instrument }) => instrument === 'flute');
      return (flute?.order.split(/\s+/) ?? []).flatMap(
        (bar) => flute?.patterns[bar]?.split(' ') ?? [],
      );
    };
    expect(notes('themeWinter')).toContain('D4/3');
    expect(notes('themeRain').some((note) => note.startsWith('D4'))).toBe(false);
    expect(notes('door').at(-1)).toBe('Eb4/2');
    const bell: Score = SCORES.door;
    expect(bell.parts.find(({ instrument }) => instrument === 'bell')?.patterns).toEqual({
      a: 'D4/4',
    });
  });

  it('has some of the tune of year 4 in every piece of years 5 to 7 (#447, #494, #544)', () => {
    // A tune by its steps, whatever its key and speed: the notes of a part, one after the other.
    const tunes = (score: Score): string[] =>
      score.parts
        .filter(({ instrument }) => instrument !== 'taiko' && instrument !== 'pad')
        .map((part) => notesOf(part, score.beatsPerBar).map(({ frequency }) => frequency))
        .map((notes) =>
          notes
            .slice(1)
            .map((hz, i) => Math.round(12 * Math.log2(hz / (notes[i] ?? hz))))
            .join(' '),
        );
    // `A Bb A | G A G Eb`, and in blossom `A B A | G A G E`.
    const AIR = /(^| )(1 -1 -2 2 -2 -4|2 -2 -2 2 -2 -3)( |$)/;
    for (const id of [
      'themeSpring',
      'valley',
      'valleyThin',
      'valleyLast',
      'themeRain',
      'farewell',
      'paradeFar',
      'door',
      'themeStill',
      'themeBare',
      'wishes',
      'vigil',
      'lastGuardian',
      'themeLast',
      'eve',
      'sevenYears',
      'lullaby',
      'machiyoi',
      'released',
      'stayed',
    ] as const)
      expect(
        tunes(SCORES[id]).some((tune) => AIR.test(tune)),
        id,
      ).toBe(true);
    // The others are played after their own tune: a phrase of eight notes in common, or more.
    for (const [rain, before] of [
      ['indoorsRain', 'indoorsWinter'],
      ['woodsRain', 'woodsWinter'],
      ['fieldsRain', 'fieldsWinter'],
      ['coastRain', 'coastWinter'],
      ['nightRain', 'nightWinter'],
      ['battleRain', 'battle'],
      ['parade', 'climax'],
      ['indoorsStill', 'indoorsWinter'],
      ['nightStill', 'nightWinter'],
      ['seabed', 'coastWinter'],
      ['battleStill', 'battle'],
      ['indoorsLast', 'indoorsStill'],
      ['nightLast', 'nightStill'],
      ['coastLast', 'seabed'],
      ['coastBare', 'coastWinter'],
      ['lesson', 'indoors'],
      ['battleLast', 'battleStill'],
    ] as const) {
      const whole = tunes(SCORES[before]);
      const phrases = tunes(SCORES[rain]).flatMap((tune) => {
        const steps = tune.split(' ');
        return steps.slice(7).map((_, i) => steps.slice(i, i + 7).join(' '));
      });
      const shared = phrases.filter((phrase) => whole.some((tune) => tune.includes(phrase)));
      expect(shared.length / phrases.length, rain).toBeGreaterThan(0.4);
    }
  });

  it('hums no more than the first three notes of the air after the answer (#494)', () => {
    const score: Score = SCORES.tomorrow;
    const flute = score.parts.find(({ instrument }) => instrument === 'flute');
    if (flute === undefined) throw new Error('No flute');
    const steps = notesOf(flute, 4).map(({ frequency }) => frequency);
    expect(steps.map((hz) => Math.round(12 * Math.log2(hz / (steps[0] ?? hz))))).toEqual([0, 1, 0]);
  });

  it('empties the valley without losing time: its three pieces last as long (#447)', () => {
    const full: Score = SCORES.valley;
    for (const id of ['valleyThin', 'valleyLast'] as const) {
      const less: Score = SCORES[id];
      expect([less.bpm, less.beatsPerBar, barsOf(less)]).toEqual([
        full.bpm,
        full.beatsPerBar,
        barsOf(full),
      ]);
    }
  });
});
