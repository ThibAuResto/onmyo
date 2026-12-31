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

  it('has some of the tune of year 4 in every piece of years 5 and 6 (#447, #494)', () => {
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
