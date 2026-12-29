import { describe, expect, it } from 'vitest';
import { SCORE_IDS, SCORES } from '../../../data/music/scores';
import {
  barsOf,
  frequencyOf,
  loudnessOf,
  notesOf,
  PEAK,
  renderScore,
  type Part,
  type Score,
} from './synth';

const RATE = 11025;

const koto = (pattern: string, order = 'a'): Part => ({
  instrument: 'koto',
  level: -18,
  pan: 0,
  patterns: { a: pattern },
  order,
});
const score = (...parts: Part[]): Score => ({ bpm: 60, beatsPerBar: 4, reverb: 0.2, parts });

describe('frequencyOf', () => {
  it('reads notes, flats and sharps', () => {
    expect(frequencyOf('A4')).toBe(440);
    expect(frequencyOf('A3')).toBe(220);
    expect(frequencyOf('C4')).toBeCloseTo(261.63, 2);
    expect(frequencyOf('Bb3')).toBeCloseTo(frequencyOf('A#3'), 9);
  });

  it('refuses anything else', () => {
    expect(() => frequencyOf('H4')).toThrow(/Not a note/);
  });
});

describe('notesOf', () => {
  it('places notes, chords and rests in time, bar after bar', () => {
    const notes = notesOf(koto('A4/1 -/2 A3+A4/1', 'a . a'), 4);
    expect(notes.map(({ at }) => at)).toEqual([0, 3, 3, 8, 11, 11]);
    expect(notes[1]).toEqual({ at: 3, beats: 1, frequency: 220 });
  });

  it('refuses a bar that is not full, an unknown pattern, a note with no length', () => {
    expect(() => notesOf(koto('A4/3'), 4)).toThrow(/3 beats in a bar of 4/);
    expect(() => notesOf(koto('A4/4', 'b'), 4)).toThrow(/no pattern "b"/);
    expect(() => notesOf(koto('A4'), 4)).toThrow(/no length/);
  });
});

describe('renderScore', () => {
  const { left, right } = renderScore(score(koto('A3/1 -/3')), RATE);

  it('lasts its bars exactly, at its peak, without a stray value', () => {
    expect(left.length).toBe(4 * RATE);
    const peak = left.reduce((max, v, i) => Math.max(max, Math.abs(v), Math.abs(right[i] ?? 0)), 0);
    expect(peak).toBeCloseTo(PEAK, 9);
    expect(left.every(Number.isFinite)).toBe(true);
  });

  it('gives the same samples each time', () => {
    expect(renderScore(score(koto('A3/1 -/3')), RATE).left).toEqual(left);
  });

  it('plays a string in tune', () => {
    // The lag at which the sound looks most like itself, over 8 periods.
    const near = (8 * RATE) / 220;
    const likeness = (lag: number): number => {
      let sum = 0;
      for (let i = 2000; i < 7000; i++) sum += (left[i] ?? 0) * (left[i + lag] ?? 0);
      return sum;
    };
    const lags = Array.from({ length: 41 }, (_, i) => Math.round(near) - 20 + i);
    const best = lags.reduce((a, b) => (likeness(b) > likeness(a) ? b : a));
    expect(Math.abs(best - near)).toBeLessThan(1);
  });

  it('rings on from its end over its start', () => {
    const late = renderScore(score(koto('-/3 A3/1')), RATE).left;
    expect(late.subarray(0, 200).some((v) => Math.abs(v) > 0.01)).toBe(true);
  });
});

describe('the weather and the walls (#447)', () => {
  const held = (instrument: 'rain' | 'wind', note: string): Score => ({
    ...score(koto('A3/4')),
    parts: [{ instrument, level: -20, pan: 0, patterns: { a: `${note}/4` }, order: 'a a a' }],
  });

  it.each([
    ['rain', 'G7'],
    ['wind', 'A2'],
  ] as const)('%s never stops from one bar to the next, nor over the loop', (instrument, note) => {
    const { left } = renderScore(held(instrument, note), RATE);
    const size = RATE / 2;
    const power = Array.from({ length: Math.floor(left.length / size) }, (_, i) =>
      left.subarray(i * size, (i + 1) * size).reduce((sum, v) => sum + v * v, 0),
    );
    expect(Math.min(...power)).toBeGreaterThan(Math.max(...power) / 30);
  });

  it('lets less through a wall the higher the note', () => {
    const kept = (note: string): number => {
      const open = score(koto(`${note}/4`));
      const both = { ...open, parts: [...open.parts, ...score(koto('A2/4')).parts] };
      const brightness = (piece: Score): number => {
        const { left } = renderScore(piece, RATE);
        let steps = 0;
        let whole = 0;
        left.forEach((v, i) => {
          steps += (v - (left[i - 1] ?? v)) ** 2;
          whole += v * v;
        });
        return steps / whole;
      };
      return brightness({ ...both, muffled: 500 }) / brightness(both);
    };
    expect(kept('A5')).toBeLessThan(0.5);
  });
});

describe('loudnessOf', () => {
  const tone = (gain: number, hz: number): Float64Array =>
    Float64Array.from({ length: RATE }, (_, i) => gain * Math.sin((2 * Math.PI * hz * i) / RATE));

  it('drops by 6 dB when the gain halves, whatever the rests', () => {
    const loud = tone(1, 880);
    expect(loudnessOf(loud, RATE) - loudnessOf(tone(0.5, 880), RATE)).toBeCloseTo(6.02, 1);
    const rested = new Float64Array(3 * RATE);
    rested.set(loud);
    expect(loudnessOf(rested, RATE)).toBeCloseTo(loudnessOf(loud, RATE), 0);
  });

  it('counts a low note for less than a high one', () => {
    expect(loudnessOf(tone(1, 55), RATE)).toBeLessThan(loudnessOf(tone(1, 880), RATE) - 5);
  });
});

describe('the scores (#77)', () => {
  it.each(SCORE_IDS)('%s: its parts fill every bar and last as long', (id) => {
    const piece: Score = SCORES[id];
    expect((barsOf(piece) * piece.beatsPerBar * 60) / piece.bpm).toBeGreaterThan(30);
    for (const part of piece.parts) {
      const notes = notesOf(part, piece.beatsPerBar);
      expect(notes.length).toBeGreaterThan(0);
      // Every pattern written is played.
      for (const name of Object.keys(part.patterns)) {
        expect(part.order.split(/\s+/), `${part.instrument} ${name}`).toContain(name);
      }
    }
  });
});
