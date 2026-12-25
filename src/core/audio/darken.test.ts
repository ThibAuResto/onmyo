import { describe, expect, it } from 'vitest';
import { SCORE_IDS } from '../../../data/music/scores';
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

  it('is darker everywhere outside a fight in year 4, and stays so', () => {
    for (const id of ['theme', 'indoors', 'woods', 'fields', 'coast', 'night'] as const) {
      expect(trackIn(4, id)).toBe(`${id}Winter`);
      expect(trackIn(5, id)).toBe(`${id}Winter`);
      expect(SCORE_IDS).toContain(`${id}Winter`);
    }
  });
});
