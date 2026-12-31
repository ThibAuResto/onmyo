import { darken } from '../../src/core/audio/darken';
import type { Part, Score } from '../../src/core/audio/synth';

/**
 * The music written in code (#77), one piece per mood, until each is replaced
 * by a generated one (GAME_DESIGN.md §9.3). `bun run music:gen` turns them
 * into the files the game plays: run it after any change here.
 *
 * Two Japanese scales: `yo` (D E G A B), open and warm, indoors; `in`
 * (D Eb G A Bb), with its semitones, for the woods, the night and the fights.
 */
const FIRST_YEARS = {
  /** Classroom, great hall, dormitory: a quiet koto by the fire. */
  indoors: {
    bpm: 76,
    beatsPerBar: 4,
    reverb: 0.22,
    parts: [
      {
        instrument: 'koto',
        level: -18,
        pan: -0.25,
        patterns: {
          a: 'G3/0.5 D4/0.5 G4/0.5 A4/0.5 B4/1 A4/0.5 G4/0.5',
          b: 'E3/0.5 B3/0.5 E4/0.5 G4/0.5 A4/1 G4/0.5 E4/0.5',
          c: 'D3/0.5 A3/0.5 D4/0.5 E4/0.5 G4/1 E4/0.5 D4/0.5',
          d: 'A3/0.5 E4/0.5 A4/0.5 B4/0.5 D5/1 B4/0.5 A4/0.5',
          e: 'G3+D4/1 -/0.5 B4/0.5 A4/1 G4/1',
        },
        order: 'a b c a  a b d c  a d b e',
      },
      {
        instrument: 'bass',
        level: -22,
        pan: 0,
        patterns: {
          g: 'G2/3 D3/1',
          e: 'E2/3 B2/1',
          d: 'D2/3 A2/1',
          a: 'A2/3 E3/1',
        },
        order: 'g e d g  g e a d  g a e g',
      },
      {
        instrument: 'flute',
        level: -20,
        pan: 0.3,
        patterns: {
          a: 'B4/2 A4/1 G4/1',
          b: 'E4/3 -/1',
          c: 'D5/1.5 B4/0.5 A4/2',
          d: 'G4/1 A4/1 D4/2',
          e: 'B4/1 D5/1 E5/2',
          f: 'D5/1 B4/1 A4/1 G4/1',
          g: 'G4/3 -/1',
        },
        order: '. . . .  a b c d  e f b g',
      },
      {
        instrument: 'bell',
        level: -32,
        pan: 0.5,
        patterns: { a: 'D6/4', b: '-/2 G5/2' },
        order: 'a . . b  a . . b  a . . .',
      },
    ],
  },
  /** The woods: few notes, something moving between the trees. */
  woods: {
    bpm: 84,
    beatsPerBar: 4,
    reverb: 0.34,
    parts: [
      {
        instrument: 'pad',
        level: -28,
        pan: 0,
        patterns: { a: 'A2+E3/4', d: 'D3+A3/4', b: 'Bb2+F3/4' },
        order: 'a a d a  a b d a  d b a a  a a',
      },
      {
        instrument: 'koto',
        level: -19,
        pan: -0.35,
        patterns: {
          a: 'A3/0.5 E4/0.5 F4/1 -/1 E4/0.5 D4/0.5',
          b: 'A3/1 -/0.5 Bb4/0.5 A4/1 F4/1',
          c: 'D4/0.5 A4/0.5 Bb4/1 A4/0.5 F4/0.5 E4/1',
          d: '-/1 E5/0.25 D5/0.25 Bb4/0.5 A4/2',
          e: 'A3+E4/2 -/2',
        },
        order: 'a b c e  a d c b  c d a e  b e',
      },
      {
        instrument: 'flute',
        level: -20,
        pan: 0.35,
        patterns: {
          a: 'E5/3 F5/0.5 E5/0.5',
          b: 'D5/1 Bb4/1 A4/2',
          c: 'F4/1 A4/1 Bb4/2',
          d: 'A4/3 -/1',
        },
        order: '. . . .  a b . .  c d . .  a d',
      },
      {
        instrument: 'wood',
        level: -29,
        pan: 0.6,
        patterns: { a: '-/1.5 A5/0.5 -/1.5 E5/0.5', b: '-/2 A5/0.25 A5/0.25 -/1 E5/0.5' },
        order: 'a . a b  a . a b  a . a b  a .',
      },
      {
        instrument: 'taiko',
        level: -30,
        pan: 0,
        patterns: { a: 'A1/4', b: 'A1/3 A1/1' },
        order: 'a . a .  a . b .  a . a .  b .',
      },
    ],
  },
  /** The coast of Asanagi: the swell in the low strings, a tune for boats that stay ashore. */
  coast: {
    bpm: 80,
    beatsPerBar: 3,
    reverb: 0.36,
    parts: [
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { a: 'A2+E3/3', d: 'D3+A3/3', g: 'G2+D3/3', e: 'E2+B2/3' },
        order: 'a a d a  g g a e  a a d a  g e a a  g e a a',
      },
      {
        instrument: 'koto',
        level: -19,
        pan: -0.3,
        patterns: {
          a: 'A3/0.5 E4/0.5 A4/0.5 B4/0.5 A4/0.5 E4/0.5',
          b: 'D3/0.5 A3/0.5 D4/0.5 E4/0.5 D4/0.5 A3/0.5',
          c: 'G3/0.5 D4/0.5 G4/0.5 A4/0.5 G4/0.5 D4/0.5',
          d: 'E3/0.5 B3/0.5 E4/0.5 G4/0.5 E4/0.5 B3/0.5',
          e: 'A3+E4/2 -/1',
        },
        order: 'a e b a  c c a d  a e b a  c d a e  c d a e',
      },
      {
        instrument: 'flute',
        level: -18,
        pan: 0.3,
        patterns: {
          a: 'E5/2 D5/0.5 B4/0.5',
          b: 'A4/3',
          c: 'D5/1 E5/1 G5/1',
          d: 'E5/2.5 -/0.5',
          e: 'G4/1 A4/1 B4/1',
          f: 'A5/2 G5/0.5 E5/0.5',
          g: 'D5/1.5 B4/1.5',
        },
        order: '. . . .  . . . .  a b c d  e g b .  f d b .',
      },
      {
        instrument: 'bell',
        level: -33,
        pan: 0.5,
        patterns: { a: 'E6/3', b: '-/1.5 A5/1.5' },
        order: 'a . . b  . . a .  . b . .  a . . b  . . b .',
      },
      {
        instrument: 'taiko',
        level: -31,
        pan: 0,
        patterns: { a: 'A1/3' },
        order: 'a . a .  a . a .  a . a .  a . a .  a . a .',
      },
    ],
  },
  /** The rice fields: a work song, a drum far off for the harvest, water between the notes. */
  fields: {
    bpm: 96,
    beatsPerBar: 4,
    reverb: 0.26,
    parts: [
      {
        instrument: 'pad',
        level: -29,
        pan: 0,
        patterns: { g: 'G2+D3/4', e: 'E2+B2/4', a: 'A2+E3/4', d: 'D2+A2/4' },
        order: 'g g e d  g a e d  a a e e  g a d g',
      },
      {
        instrument: 'koto',
        level: -18,
        pan: -0.3,
        patterns: {
          a: 'G3/0.5 D4/0.5 G4/0.5 D4/0.5 B4/0.5 A4/0.5 G4/1',
          b: 'E3/0.5 B3/0.5 E4/0.5 B3/0.5 G4/0.5 E4/0.5 D4/1',
          c: 'A3/0.5 E4/0.5 A4/0.5 B4/0.5 D5/0.5 B4/0.5 A4/1',
          d: 'D3/0.5 A3/0.5 D4/0.5 E4/0.5 G4/0.5 A4/0.5 D4/1',
          e: 'G3+D4/1 -/1 B4/0.5 A4/0.5 G4/1',
        },
        order: 'a a b d  a c b d  c c b b  a c d e',
      },
      {
        instrument: 'flute',
        level: -19,
        pan: 0.3,
        patterns: {
          a: 'D5/1.5 E5/0.5 D5/1 B4/1',
          b: 'A4/1 B4/0.5 A4/0.5 G4/2',
          c: 'E5/1 G5/1 E5/0.5 D5/0.5 B4/1',
          d: 'A4/3 -/1',
          e: 'B4/1 D5/1 A4/1 G4/1',
          f: 'G4/3 -/1',
        },
        order: '. . . .  a b a d  c e c d  a b e f',
      },
      {
        instrument: 'wood',
        level: -28,
        pan: 0.55,
        patterns: { a: '-/1 A5/0.5 -/1.5 A5/0.5 E5/0.5', b: '-/3 E5/0.5 E5/0.5' },
        order: 'a b a b  a b a b  a b a b  a b a .',
      },
      {
        instrument: 'taiko',
        level: -29,
        pan: -0.1,
        patterns: { a: 'A1/2 A1/1.5 A1/0.5', b: 'A1/4' },
        order: 'b . b .  a b a b  a b a b  a b a b',
      },
      {
        instrument: 'bell',
        level: -33,
        pan: -0.55,
        patterns: { a: 'D6/4', b: '-/2 B5/2' },
        order: '. a . b  . a . b  . a . b  . a . .',
      },
    ],
  },
  /** The nights: the moon, a bell far away, the school asleep. */
  night: {
    bpm: 60,
    beatsPerBar: 4,
    reverb: 0.42,
    parts: [
      {
        instrument: 'pad',
        level: -26,
        pan: 0,
        patterns: { d: 'D2+A2+D3/4', g: 'G2+D3/4', e: 'Eb2+Bb2/4', a: 'A2+Eb3/4' },
        order: 'd d g d  e d a d  g d',
      },
      {
        instrument: 'flute',
        level: -20,
        pan: 0.2,
        patterns: {
          a: 'A4/2.5 Bb4/0.5 A4/1',
          b: 'G4/1 Eb4/1 D4/2',
          c: 'D5/3 Bb4/1',
          d: 'A4/3 -/1',
        },
        order: '. a b .  c d . a  b .',
      },
      {
        instrument: 'koto',
        level: -20,
        pan: -0.4,
        patterns: {
          a: 'D3/1 A3/1 D4/1 Eb4/1',
          b: '-/2 Bb4/0.5 A4/0.5 G4/1',
          c: 'G3/1 D4/1 G4/2',
          d: 'D3/2 D4/2',
        },
        order: 'a . c b  a . b d  c d',
      },
      {
        instrument: 'bell',
        level: -27,
        pan: 0.45,
        patterns: { a: 'D5/4', b: '-/2 A5/2' },
        order: 'a . . b  a . . .  a b',
      },
    ],
  },
  /** Wild creatures, the duel, the exam: drums and quick strings. */
  battle: {
    bpm: 144,
    beatsPerBar: 4,
    reverb: 0.14,
    parts: [
      {
        instrument: 'taiko',
        level: -22,
        pan: 0,
        patterns: {
          a: 'D2/1 D2/0.5 D2/0.5 D2/1 D2/1',
          b: 'D2/1 D2/1 D2/0.5 D2/0.5 D2/1',
          f: 'D2/0.5 D2/0.5 D2/0.5 D2/0.5 G2/0.5 G2/0.5 D2/0.5 D2/0.5',
        },
        order: 'a a a b  a a a f  a a a b  a a a f  a b a b  a a a f',
      },
      {
        instrument: 'wood',
        level: -28,
        pan: 0.45,
        patterns: { a: '-/0.5 E5/0.5 -/0.5 E5/0.5 -/0.5 E5/0.5 E5/0.25 E5/0.25 E5/0.5' },
        order: 'a a a a  a a a a  a a a a  a a a a  a a a a  a a a a',
      },
      {
        instrument: 'bass',
        level: -21,
        pan: 0,
        patterns: {
          d: 'D2/0.5 D2/0.5 D3/0.5 D2/0.5 D2/0.5 D3/0.5 D2/0.5 A2/0.5',
          e: 'Eb2/0.5 Eb2/0.5 Eb3/0.5 Eb2/0.5 Eb2/0.5 Eb3/0.5 Eb2/0.5 Bb2/0.5',
          g: 'G2/0.5 G2/0.5 G3/0.5 G2/0.5 G2/0.5 G3/0.5 G2/0.5 D3/0.5',
          a: 'A2/0.5 A2/0.5 A3/0.5 A2/0.5 A2/0.5 A3/0.5 G2/0.5 Eb2/0.5',
        },
        order: 'd d e d  d d g a  d d e d  g g e a  g g d d  e e a a',
      },
      {
        instrument: 'koto',
        level: -20,
        pan: -0.35,
        patterns: {
          a: 'D4/0.5 A4/0.5 D5/0.5 A4/0.5 Bb4/0.5 A4/0.5 G4/0.5 A4/0.5',
          e: 'Eb4/0.5 Bb4/0.5 Eb5/0.5 Bb4/0.5 G4/0.5 Bb4/0.5 A4/0.5 G4/0.5',
          g: 'G4/0.5 D5/0.5 G5/0.5 D5/0.5 Bb4/0.5 D5/0.5 A4/0.5 Bb4/0.5',
          h: 'A4/0.5 Eb5/0.5 A5/0.5 Eb5/0.5 D5/0.5 Bb4/0.5 A4/0.5 G4/0.5',
        },
        order: 'a a e a  a a g h  a a e a  g g e h  g g a a  e e h h',
      },
      {
        instrument: 'lead',
        level: -20,
        pan: 0.25,
        patterns: {
          a: 'D5/1.5 Eb5/0.5 D5/1 A4/1',
          b: 'Bb4/1 A4/0.5 G4/0.5 A4/2',
          c: 'G4/1 Bb4/1 D5/1 Eb5/1',
          d: 'D5/3 -/1',
          e: 'G5/1.5 Eb5/0.5 D5/2',
          f: 'Eb5/1 D5/1 Bb4/1 G4/1',
          g: 'A4/3 -/1',
        },
        order: '. . . .  a b c d  a b c d  e f a g  e e a d  f c g .',
      },
    ],
  },
  /** The year's climax: a slower, heavier fight, the drums far apart. */
  climax: {
    bpm: 112,
    beatsPerBar: 4,
    reverb: 0.26,
    parts: [
      {
        instrument: 'taiko',
        level: -21,
        pan: 0,
        patterns: {
          a: 'A1/1.5 A1/1.5 A1/1',
          b: 'A1/1.5 A1/0.5 A1/0.5 A1/0.5 D2/1',
          r: 'A1/0.5 A1/0.5 A1/0.5 A1/0.5 A1/0.25 A1/0.25 A1/0.25 A1/0.25 D2/0.5 D2/0.5',
        },
        order: 'a b a b  a b a r  a b a b  a b a r  a b a r',
      },
      {
        instrument: 'pad',
        level: -29,
        pan: 0,
        patterns: { a: 'A2+E3/4', b: 'Bb2+E3/4', d: 'D2+A2/4', f: 'F2+Bb2/4' },
        order: 'a a b a  a a d b  a a b a  d f b b  d f b a',
      },
      {
        instrument: 'bass',
        level: -21,
        pan: 0,
        patterns: {
          a: 'A2/0.75 A2/0.75 E2/0.5 A2/0.75 Bb2/0.75 A2/0.5',
          b: 'Bb2/0.75 Bb2/0.75 F2/0.5 Bb2/0.75 A2/0.75 F2/0.5',
          d: 'D2/0.75 D2/0.75 A2/0.5 D2/0.75 D3/0.75 A2/0.5',
          f: 'F2/0.75 F2/0.75 Bb2/0.5 F2/0.75 E2/0.75 F2/0.5',
        },
        order: 'a a b a  a a d b  a a b a  d f b b  d f b a',
      },
      {
        instrument: 'koto',
        level: -21,
        pan: -0.4,
        patterns: {
          a: 'A3/0.5 E4/0.5 F4/0.5 E4/0.5 A4/0.5 F4/0.5 E4/0.5 Bb3/0.5',
          b: 'Bb3/0.5 F4/0.5 Bb4/0.5 A4/0.5 F4/0.5 E4/0.5 D4/0.5 Bb3/0.5',
          d: 'D4/0.5 A4/0.5 D5/0.5 Bb4/0.5 A4/0.5 F4/0.5 E4/0.5 D4/0.5',
        },
        order: '. . . .  a a d b  a a b a  d d b b  d d b a',
      },
      {
        instrument: 'flute',
        level: -18,
        pan: 0.3,
        patterns: {
          a: 'E5/2 F5/1 E5/1',
          b: 'Bb4/1 A4/3',
          c: 'D5/1.5 E5/0.5 F5/2',
          d: 'A5/2 F5/1 E5/1',
          e: 'E5/3 -/1',
        },
        order: '. . . .  . . . .  a b a e  c d b .  c d a b',
      },
      {
        instrument: 'bell',
        level: -27,
        pan: 0.5,
        patterns: { a: 'A4/4' },
        order: 'a . . .  a . . .  a . . .  a . . .  a . . .',
      },
    ],
  },
} as const satisfies Record<string, Score>;

/** A slow double stroke under the winter: a step, or a heart, below the floor. */
const step = (bars: string): Part => ({
  instrument: 'taiko',
  level: -30,
  pan: 0,
  patterns: { s: 'A1/0.75 A1/3.25' },
  order: bars,
});

/**
 * Year 4 (docs/year-4.md): the same tunes, slower and lower. The open scale closes,
 * E and B going flat; one bar in four or so, the tune holds its breath.
 */
const WINTER = {
  /** The school under the snow. The game's theme is a recording: this stands in for its winter. */
  themeWinter: {
    bpm: 66,
    beatsPerBar: 4,
    reverb: 0.4,
    parts: [
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { d: 'D2+A2/4', g: 'G2+D3/4', b: 'Bb1+F2/4', a: 'A1+E2/4' },
        order: 'd d g d  b g a d  g b a d',
      },
      {
        instrument: 'koto',
        level: -19,
        pan: -0.3,
        patterns: {
          a: 'D3/1 A3/1 D4/1 Eb4/0.5 D4/0.5',
          b: 'G3/1 D4/1 G4/1.5 A4/0.5',
          c: 'Bb3/1 D4/0.5 Eb4/0.5 D4/2',
          d: 'A3/1.5 G3/0.5 A3/2',
          e: 'D3+A3/2 -/2',
        },
        order: 'a . b e  c b d .  b c d e',
      },
      {
        instrument: 'flute',
        level: -20,
        pan: 0.3,
        patterns: {
          a: 'A4/2 Bb4/0.5 A4/1.5',
          b: 'G4/1 A4/0.5 G4/0.5 Eb4/2',
          c: 'D4/3 -/1',
          d: 'D5/1.5 Bb4/0.5 A4/2',
        },
        order: '. . . .  a b c .  d b c .',
      },
      {
        instrument: 'bell',
        level: -30,
        pan: 0.45,
        patterns: { a: 'D5/4' },
        order: 'a . . .  . . a .  . . . .',
      },
      step('. . s .  . . s .  . . s .'),
    ],
  },
  indoorsWinter: darken(FIRST_YEARS.indoors, {
    bpm: 66,
    lower: 2,
    flat: ['E', 'B'],
    // Warm still: the fire is lit, and people are close.
    rests: { every: 6, of: ['flute'] },
    reverb: 0.28,
    added: [],
  }),
  woodsWinter: darken(FIRST_YEARS.woods, {
    bpm: 72,
    lower: 3,
    flat: [],
    rests: { every: 4, of: ['koto', 'wood'] },
    reverb: 0.42,
    added: [step('. . s .  . . s .  . . s .  . .')],
  }),
  coastWinter: darken(FIRST_YEARS.coast, {
    bpm: 75,
    lower: 3,
    flat: ['B'],
    rests: { every: 5, of: ['koto', 'flute'] },
    reverb: 0.44,
    added: [],
  }),
  fieldsWinter: darken(FIRST_YEARS.fields, {
    bpm: 82,
    lower: 3,
    flat: ['E', 'B'],
    rests: { every: 4, of: ['koto', 'wood'] },
    reverb: 0.36,
    added: [],
  }),
  nightWinter: darken(FIRST_YEARS.night, {
    bpm: 52,
    lower: 2,
    flat: [],
    rests: { every: 5, of: ['koto', 'flute'] },
    reverb: 0.5,
    added: [step('. s . .  . s . .  . s')],
  }),
} as const satisfies Record<string, Score>;

/** The mountain of year 4, where nothing was ever played before: high, bare, wide apart. */
const HEIGHTS = {
  pass: {
    bpm: 60,
    beatsPerBar: 4,
    reverb: 0.55,
    parts: [
      {
        instrument: 'pad',
        level: -26,
        pan: 0,
        patterns: { d: 'D2+A2/4', e: 'Eb2+Bb2/4', g: 'G2+D3/4', a: 'A1+E2/4' },
        order: 'd d e d  g e a .  g e a d',
      },
      {
        instrument: 'flute',
        level: -19,
        pan: 0.3,
        patterns: {
          a: 'A4/2.5 Bb4/0.5 A4/1',
          b: 'D5/3 -/1',
          c: 'Eb5/1 D5/1 Bb4/2',
          d: 'G4/1.5 A4/2.5',
        },
        order: '. a b .  c d . .  b c d .',
      },
      {
        // The echo of the flute, across the lake, a bar late.
        instrument: 'flute',
        level: -30,
        pan: -0.6,
        patterns: { a: 'A4/2.5 Bb4/0.5 A4/1', b: 'D5/3 -/1', d: 'G4/1.5 A4/2.5' },
        order: '. . a .  . . d .  . b . d',
      },
      {
        instrument: 'koto',
        level: -23,
        pan: -0.25,
        patterns: {
          a: 'D4/1 A4/3',
          b: 'G3/0.5 D4/0.5 Eb4/3',
          c: 'A3/1 Eb4/1 D4/2',
        },
        order: 'a . . b  . . c .  . c . a',
      },
      {
        instrument: 'bell',
        level: -29,
        pan: 0.5,
        patterns: { a: 'D6/4', b: 'A5/1.5 D6/2.5' },
        order: 'a . . .  . . b .  . . b .',
      },
      step('. . . s  . . . s  . . . s'),
    ],
  },
} as const satisfies Record<string, Score>;

/** Five notes for the one under the school (docs/year-4.md): first heard in the dreams, slow and far away. */
const HER_NOTES = 'D4/1.5 A4/1.5 Bb4/1 G4/2 A4/2';

const DREAMS = {
  /** The shiki's dreams: her five notes, a held breath, and nothing to be afraid of. */
  dream: {
    bpm: 50,
    beatsPerBar: 8,
    reverb: 0.6,
    parts: [
      {
        instrument: 'pad',
        level: -25,
        pan: 0,
        patterns: { d: 'D2+A2/8', g: 'G2+D3/8', e: 'Eb2+Bb2/8' },
        order: 'd g d e d',
      },
      {
        instrument: 'bell',
        level: -21,
        pan: -0.2,
        patterns: { a: HER_NOTES, b: 'D5/3 A4/5', r: '-/8' },
        order: 'a r a b r',
      },
      {
        instrument: 'flute',
        level: -24,
        pan: 0.35,
        patterns: { a: '-/2 D5/2 Eb5/1 D5/3', r: '-/8', b: 'A4/4 -/4' },
        order: 'r a r b r',
      },
      {
        instrument: 'koto',
        level: -26,
        pan: 0.1,
        patterns: { a: '-/4 D3/2 A3/2', b: '-/6 G3/2' },
        order: 'a b a b a',
      },
    ],
  },
} as const satisfies Record<string, Score>;

/** Some bars of a piece, and only some of its instruments: what is left of it. */
function remains(
  score: Score,
  from: number,
  to: number,
  kept: readonly Part['instrument'][],
): Score {
  const parts = score.parts
    .filter(({ instrument }) => kept.includes(instrument))
    .map((part) => ({ ...part, order: part.order.trim().split(/\s+/).slice(from, to).join(' ') }));
  return { ...score, parts };
}

/** One bar in so many, over a whole piece. */
const everyBar = (name: string, bars: number): string => Array<string>(bars).fill(name).join(' ');

/** The flutes of year 5: a third of the air they had, enough to know them (`Score.breath`). */
const SOFT = 0.33;
/** Slow notes leave that breath bare for seconds at a time: a trace of it is enough then. */
const FAINT = 0.1;

/** The school's air as year 4 plays it, bar by bar: each piece of year 5 has some of it. */
const AIR = {
  a: 'A4/2 Bb4/0.5 A4/1.5',
  b: 'G4/1 A4/0.5 G4/0.5 Eb4/2',
  /** Its last note. */
  c: 'D4/3 -/1',
  d: 'D5/1.5 Bb4/0.5 A4/2',
} as const;

/** The school's air in three time and in blossom. */
const VALLEY_TUNE = {
  a: 'A4/1.5 B4/0.5 A4/1',
  b: 'G4/0.5 A4/0.5 G4/0.5 E4/1.5',
  c: 'D4/2.5 -/0.5',
  d: 'D5/1 B4/0.5 A4/1.5',
} as const;

const VALLEY = {
  koto: {
    instrument: 'koto',
    level: -18,
    pan: -0.3,
    patterns: {
      a: 'D4/0.5 A4/0.5 D5/0.5 E5/0.5 D5/0.5 A4/0.5',
      b: 'B3/0.5 G4/0.5 B4/0.5 D5/0.5 B4/0.5 G4/0.5',
      c: 'G3/0.5 D4/0.5 G4/0.5 B4/0.5 A4/0.5 G4/0.5',
      d: 'A3/0.5 E4/0.5 A4/0.5 B4/0.5 A4/0.5 E4/0.5',
      e: 'D4+A4/2 -/1',
    },
    order: 'a b c d  a b d e  c d b a  c d a e  b c d e',
  },
  flute: {
    instrument: 'flute',
    level: -18,
    pan: 0.3,
    patterns: { ...VALLEY_TUNE, e: 'E5/1.5 D5/0.5 B4/1', f: 'G4/1 A4/1 B4/1' },
    order: '. . . .  a b c .  d b c .  e f d .  a b c .',
  },
  bell: {
    instrument: 'bell',
    level: -31,
    pan: 0.5,
    patterns: { a: 'D6/3', b: '-/1.5 A6/1.5', c: '-/1 E6/0.5 D6/1.5' },
    order: 'a . b .  c . . b  . a . c  . b . .  a . c .',
  },
  pad: {
    instrument: 'pad',
    level: -28,
    pan: 0,
    patterns: { d: 'D3+A3/3', g: 'G2+D3/3', b: 'B2+F#3/3', a: 'A2+E3/3' },
    order: 'd b g a  d g d a  b g d a  a g d a  d g d a',
  },
  wood: {
    instrument: 'wood',
    level: -31,
    pan: 0.6,
    patterns: { a: '-/2 E5/0.5 A5/0.5', b: '-/1 A5/0.25 A5/0.25 -/1.5' },
    order: '. a . b  . a . .  b . a .  . b . a  . . b .',
  },
} as const satisfies Record<string, Part>;
const VALLEY_AIR = { bpm: 84, beatsPerBar: 3, reverb: 0.34, breath: SOFT } as const;

/**
 * Year 5 (docs/year-5.md), in two colours. In blossom, the school's air is almost
 * bright, over a low note that never stops. Once the guardian has died it rains, and
 * the air breaks off before its last note: only `door` plays it.
 */
const SPRING = {
  themeSpring: {
    bpm: 68,
    beatsPerBar: 4,
    reverb: 0.34,
    breath: SOFT,
    parts: [
      {
        // The note that does not stop, whatever the tune does.
        instrument: 'pad',
        level: -25,
        pan: 0,
        patterns: { d: 'D2+A2/4' },
        order: everyBar('d', 12),
      },
      {
        instrument: 'koto',
        level: -18,
        pan: -0.3,
        patterns: {
          a: 'D3/0.5 A3/0.5 D4/0.5 E4/0.5 G4/1 E4/0.5 D4/0.5',
          b: 'G3/0.5 D4/0.5 G4/0.5 A4/0.5 B4/1 A4/1',
          c: 'B3/0.5 E4/0.5 G4/1 E4/0.5 D4/1.5',
          d: 'A3/1 E4/0.5 G4/0.5 A4/2',
          e: 'D3+A3/2 -/2',
        },
        order: 'a b a e  c b d e  b c d e',
      },
      {
        instrument: 'flute',
        level: -19,
        pan: 0.3,
        patterns: {
          a: 'A4/2 B4/0.5 A4/1.5',
          b: 'G4/1 A4/0.5 G4/0.5 E4/2',
          c: 'D4/3 -/1',
          d: 'D5/1.5 B4/0.5 A4/2',
        },
        order: '. . . .  a b c .  d b c .',
      },
      {
        instrument: 'bell',
        level: -30,
        pan: 0.45,
        patterns: { a: 'D6/4', b: '-/2 A5/2' },
        order: 'a . b .  . . a .  . b . .',
      },
    ],
  },
  /** The valley of cherry trees. The three pieces keep time together: nearer the rope, less is left. */
  valley: {
    ...VALLEY_AIR,
    parts: [VALLEY.koto, VALLEY.flute, VALLEY.bell, VALLEY.pad, VALLEY.wood],
  },
  valleyThin: {
    ...VALLEY_AIR,
    reverb: 0.42,
    parts: [
      {
        ...VALLEY.flute,
        level: -20,
        patterns: VALLEY_TUNE,
        order: '. . . .  a b c .  . . . .  d b c .  . . . .',
      },
      VALLEY.koto,
      VALLEY.pad,
    ],
  },
  /** The air alone, one string at a time. */
  valleyLast: {
    ...VALLEY_AIR,
    reverb: 0.5,
    parts: [
      {
        ...VALLEY.koto,
        patterns: {
          a: 'A3/1.5 B3/0.5 A3/1',
          b: 'G3/0.5 A3/0.5 G3/0.5 E3/1.5',
          d: 'D4/1 B3/0.5 A3/1.5',
          e: 'D3/3',
        },
        order: 'e . . .  a b . .  e . . .  d b . .  e . . .',
      },
      { ...VALLEY.pad, level: -31 },
    ],
  },
} as const satisfies Record<string, Score>;

/**
 * Made as the winter was, from the same tunes: slower and a little lower again, the
 * bells and the wood gone. The strings stay under the flute: alone, it sounds thin.
 */
const RAIN = {
  /** The winter's air, and the note it does not reach: its `c` never comes. */
  themeRain: {
    bpm: 58,
    beatsPerBar: 4,
    reverb: 0.42,
    breath: SOFT,
    parts: [
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { d: 'D2+A2/4', g: 'G2+D3/4', b: 'Bb1+F2/4', a: 'A1+E2/4' },
        order: 'd g d a  b g d a  d g a',
      },
      {
        instrument: 'koto',
        level: -19,
        pan: -0.3,
        patterns: {
          a: 'D3/1 A3/1 D4/1 Eb4/0.5 D4/0.5',
          b: 'G3/1 D4/1 G4/1.5 A4/0.5',
          c: 'Bb3/1 D4/0.5 Eb4/0.5 D4/2',
          d: 'A3/1.5 G3/0.5 A3/2',
          e: 'D3+A3/2 -/2',
        },
        order: 'a b e d  c b e d  a b d',
      },
      {
        instrument: 'flute',
        level: -20,
        pan: 0.3,
        patterns: { a: AIR.a, b: AIR.b, d: AIR.d },
        order: 'a b . .  d b . .  a b .',
      },
      step('. . . s  . . . s  . . s'),
    ],
  },
  indoorsRain: {
    ...darken(remains(FIRST_YEARS.indoors, 2, 12, ['koto', 'bass', 'flute']), {
      bpm: 56,
      lower: 3,
      flat: ['E', 'B'],
      rests: { every: 6, of: ['koto'] },
      reverb: 0.32,
      added: [],
    }),
    breath: SOFT,
  },
  woodsRain: {
    ...darken(remains(FIRST_YEARS.woods, 0, 12, ['pad', 'koto', 'flute']), {
      bpm: 64,
      lower: 4,
      flat: [],
      rests: { every: 4, of: ['koto'] },
      reverb: 0.44,
      added: [step('. . s .  . . s .  . . s .')],
    }),
    breath: SOFT,
  },
  fieldsRain: {
    ...darken(remains(FIRST_YEARS.fields, 4, 16, ['pad', 'koto', 'flute', 'taiko']), {
      bpm: 72,
      lower: 4,
      flat: ['E', 'B'],
      rests: { every: 4, of: ['koto'] },
      reverb: 0.4,
      added: [],
    }),
    breath: SOFT,
  },
  coastRain: {
    ...darken(remains(FIRST_YEARS.coast, 4, 20, ['pad', 'koto', 'flute', 'taiko']), {
      bpm: 66,
      lower: 4,
      flat: ['B'],
      rests: { every: 5, of: ['koto'] },
      reverb: 0.46,
      added: [],
    }),
    breath: SOFT,
  },
  /** The night of year 4, with no bell to light it. */
  nightRain: {
    ...darken(remains(FIRST_YEARS.night, 0, 10, ['pad', 'koto', 'flute']), {
      bpm: 50,
      lower: 3,
      flat: [],
      rests: { every: 5, of: ['koto', 'flute'] },
      reverb: 0.48,
      added: [step('. s . .  . s . .  . s')],
    }),
    breath: SOFT,
  },
  /** The same fight, with no flight in it. */
  battleRain: {
    ...darken(remains(FIRST_YEARS.battle, 4, 24, ['taiko', 'bass', 'koto', 'lead']), {
      bpm: 126,
      lower: 3,
      flat: [],
      rests: { every: 5, of: ['koto'] },
      reverb: 0.22,
      added: [],
    }),
    breath: SOFT,
  },
  /** The guardian goes: the air, whole once, then broken off in the middle of a bar. */
  farewell: {
    bpm: 54,
    beatsPerBar: 4,
    reverb: 0.46,
    breath: SOFT,
    parts: [
      {
        instrument: 'flute',
        level: -20,
        pan: 0.15,
        patterns: { ...AIR, x: 'G4/1 A4/0.5 -/2.5' },
        order: 'a b c d x . . .',
      },
      {
        instrument: 'koto',
        level: -21,
        pan: -0.2,
        patterns: {
          a: 'D3/1 A3/1 D4/2',
          b: 'G3/1 D4/1 Eb4/2',
          d: 'Bb3/1 D4/1 F4/2',
          x: 'G3/1 D4/0.5 -/2.5',
        },
        order: 'a b a d x . . .',
      },
      {
        instrument: 'pad',
        level: -28,
        pan: 0,
        patterns: { d: 'D2+A2/4', g: 'G2+D3/4', b: 'Bb2+F3/4' },
        order: 'd g d b . . . .',
      },
    ],
  },
} as const satisfies Record<string, Score>;

const TREAD: Part = {
  instrument: 'taiko',
  level: -23,
  pan: 0,
  patterns: { a: 'A1/2 A1/2' },
  order: everyBar('a', 12),
};

/** The night of the parade: one drum, at a walk, that the game brings nearer. */
const PARADE = {
  /** With the drum, the school's air on the strings: it is the school they come to. */
  paradeFar: {
    bpm: 66,
    beatsPerBar: 4,
    reverb: 0.36,
    parts: [
      TREAD,
      {
        instrument: 'koto',
        level: -20,
        pan: 0,
        patterns: { a: AIR.a, b: AIR.b, d: AIR.d, e: 'D3+A3/4' },
        order: 'e . a b  e . d b  e . a b',
      },
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { d: 'D2+A2/4', g: 'G2+D3/4', e: 'Eb2+Bb2/4' },
        order: 'd d d e  d d g e  d d d e',
      },
    ],
  },
  /** Miagero: the climax's tune comes with it, over the same drum. */
  parade: {
    ...darken(remains(FIRST_YEARS.climax, 8, 20, ['pad', 'bass', 'koto', 'flute']), {
      bpm: 88,
      lower: 3,
      flat: [],
      rests: { every: 4, of: ['koto'] },
      reverb: 0.3,
      added: [TREAD],
    }),
    breath: SOFT,
  },
  /** Behind the sealed door, at the very end: the air, and its last note at last. */
  door: {
    bpm: 50,
    beatsPerBar: 4,
    reverb: 0.5,
    breath: SOFT,
    parts: [
      {
        instrument: 'flute',
        level: -21,
        pan: 0.1,
        patterns: { a: AIR.a, b: AIR.b },
        order: 'a b . . . . .',
      },
      {
        instrument: 'koto',
        level: -22,
        pan: -0.2,
        patterns: { a: 'D3/1 A3/1 D4/2', b: 'G3/1 D4/1 Eb4/2' },
        order: 'a b . . . . .',
      },
      {
        instrument: 'bell',
        level: -20,
        pan: 0,
        patterns: { a: 'D4/4' },
        order: '. . . a . . .',
      },
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { d: 'D3+A3/4', g: 'G2+D3/4' },
        order: 'd g . d d . .',
      },
    ],
  },
} as const satisfies Record<string, Score>;

/** The school's air an octave down, for the strings when no flute is left. */
const LOW_AIR = {
  a: 'A3/2 Bb3/0.5 A3/1.5',
  b: 'G3/1 A3/0.5 G3/0.5 Eb3/2',
  c: 'D3/3 -/1',
  d: 'D4/1.5 Bb3/0.5 A3/2',
} as const;

const STILL_STRINGS = {
  a: 'D3/1 A3/1 D4/1 Eb4/0.5 D4/0.5',
  b: 'G3/1 D4/1 G4/1.5 A4/0.5',
  c: 'Bb3/1 D4/0.5 Eb4/0.5 D4/2',
  d: 'A3/1.5 G3/0.5 A3/2',
  e: 'D3+A3/2 -/2',
} as const;

/** The same piece in a lower key, nothing else changed. */
const sunk = (score: Score, lower: number): Score => ({
  ...darken(score, {
    bpm: score.bpm,
    lower,
    flat: [],
    rests: { every: 1, of: [] },
    reverb: score.reverb,
    added: [],
  }),
  breath: SOFT,
});

/**
 * Year 6 (docs/year-6.md): the moon does not rise and the sea has stopped. The same
 * tunes again, lower and slower, and they wait: they stop in the middle, a bar goes
 * by, they pick up where they were.
 */
const STILL = {
  /** The school's air, with holes in it. Only the low strings go on. */
  themeStill: sunk(
    {
      bpm: 52,
      beatsPerBar: 4,
      reverb: 0.44,
      parts: [
        {
          instrument: 'pad',
          level: -27,
          pan: 0,
          patterns: { d: 'D2+A2/4', g: 'G2+D3/4', b: 'Bb1+F2/4', e: 'Eb2+Bb2/4' },
          order: 'd g d d  b d g e  d d',
        },
        {
          instrument: 'koto',
          level: -19,
          pan: -0.3,
          patterns: STILL_STRINGS,
          order: 'a b e .  c e b .  a e',
        },
        {
          instrument: 'flute',
          level: -20,
          pan: 0.3,
          patterns: { a: AIR.a, b: AIR.b, d: AIR.d },
          order: 'a b . .  d . b .  a .',
        },
        step('. . . s  . . . s  . s'),
      ],
    },
    2,
  ),
  /** Once a second guardian has died: no flute, no drum, the air one string at a time. */
  themeBare: sunk(
    {
      bpm: 48,
      beatsPerBar: 4,
      reverb: 0.5,
      parts: [
        {
          instrument: 'koto',
          level: -18,
          pan: -0.15,
          patterns: { a: LOW_AIR.a, b: LOW_AIR.b, d: LOW_AIR.d },
          order: 'a . b .  d b . a  .',
        },
        {
          instrument: 'pad',
          level: -26,
          pan: 0,
          patterns: { d: 'D2+A2/4', g: 'G2+D3/4', e: 'Eb2+Bb2/4' },
          order: 'd d g e  d g e d  d',
        },
      ],
    },
    2,
  ),
  /** The hall, almost in a whisper. */
  indoorsStill: {
    ...darken(remains(FIRST_YEARS.indoors, 3, 12, ['koto', 'bass', 'flute']), {
      bpm: 50,
      lower: 5,
      flat: ['E', 'B'],
      rests: { every: 4, of: ['koto', 'flute'] },
      reverb: 0.36,
      added: [],
    }),
    breath: SOFT,
  },
  /** The nights with no moon: one low note held, and the night's tune far above it. */
  nightStill: {
    ...darken(remains(FIRST_YEARS.night, 0, 9, ['koto', 'flute']), {
      bpm: 47,
      lower: 4,
      flat: [],
      rests: { every: 5, of: ['koto', 'flute'] },
      reverb: 0.54,
      added: [
        {
          instrument: 'pad',
          level: -26,
          pan: 0,
          patterns: { d: 'Bb2+F3/4' },
          order: everyBar('d', 9),
        },
      ],
    }),
    breath: FAINT,
  },
  /** The bottom of the sea: the tune of the coast, so slow that it takes a while to know it. */
  seabed: {
    ...darken(remains(FIRST_YEARS.coast, 8, 20, ['pad', 'koto', 'flute']), {
      bpm: 46,
      lower: 5,
      flat: ['B'],
      rests: { every: 5, of: ['koto'] },
      reverb: 0.52,
      added: [],
    }),
    breath: FAINT,
  },
  /** The evening of the wishes: the one bright piece of the year, and the air has its last note back. */
  wishes: {
    bpm: 74,
    beatsPerBar: 4,
    reverb: 0.3,
    breath: SOFT,
    parts: [
      {
        instrument: 'pad',
        level: -28,
        pan: 0,
        patterns: { d: 'D3+A3/4', g: 'G2+D3/4', b: 'B2+F#3/4', a: 'A2+E3/4' },
        order: 'd b g a  d g d a  b g d d',
      },
      {
        instrument: 'koto',
        level: -18,
        pan: -0.3,
        patterns: {
          a: 'D4/0.5 A4/0.5 D5/0.5 E5/0.5 D5/1 A4/0.5 G4/0.5',
          b: 'B3/0.5 G4/0.5 B4/0.5 D5/0.5 B4/1 A4/1',
          c: 'G3/0.5 D4/0.5 G4/0.5 A4/0.5 B4/1 G4/1',
          d: 'A3/0.5 E4/0.5 A4/0.5 B4/0.5 A4/1 E4/1',
          e: 'D4+A4/2 -/2',
        },
        order: 'a b c d  a c e d  b c a e',
      },
      {
        instrument: 'flute',
        level: -19,
        pan: 0.3,
        patterns: {
          a: 'A4/2 B4/0.5 A4/1.5',
          b: 'G4/1 A4/0.5 G4/0.5 E4/2',
          c: 'D4/3 -/1',
          d: 'D5/1.5 B4/0.5 A4/2',
        },
        order: '. . . .  a b c .  d b c .',
      },
      {
        instrument: 'bell',
        level: -30,
        pan: 0.45,
        patterns: { a: 'D6/4', b: '-/2 A5/2', c: '-/1 E6/1 D6/2' },
        order: 'a . b .  c . a .  b . c .',
      },
    ],
  },
  /** The three nights on the wall: two steps, a stop. It never goes faster. */
  vigil: {
    bpm: 63,
    beatsPerBar: 4,
    reverb: 0.38,
    breath: SOFT,
    parts: [
      {
        instrument: 'taiko',
        level: -24,
        pan: 0,
        patterns: { a: 'A1/1 A1/3' },
        order: everyBar('a', 12),
      },
      {
        instrument: 'pad',
        level: -26,
        pan: 0,
        patterns: { d: 'C2+G2/4', e: 'Db2+Ab2/4', g: 'F2+C3/4' },
        order: 'd d d e  d g d e  d g e d',
      },
      {
        instrument: 'koto',
        level: -20,
        pan: -0.3,
        patterns: {
          a: 'G3/2 Ab3/0.5 G3/1.5',
          b: 'F3/1 G3/0.5 F3/0.5 Db3/2',
          d: 'C4/1.5 Ab3/0.5 G3/2',
          e: 'C3+G3/4',
        },
        order: 'e . a b  e . d b  e . a b',
      },
      {
        // The same call, a bar late, from the other end of the wall.
        instrument: 'flute',
        level: -26,
        pan: 0.45,
        patterns: { a: 'G4/2 Ab4/0.5 G4/1.5', d: 'C5/1.5 Ab4/0.5 G4/2' },
        order: '. . . a  . . . d  . . . a',
      },
    ],
  },
  /** The fights, and the duel: the first year's, with its feet in the mud. */
  battleStill: {
    ...darken(remains(FIRST_YEARS.battle, 4, 24, ['taiko', 'bass', 'koto', 'lead']), {
      bpm: 114,
      lower: 5,
      flat: [],
      rests: { every: 4, of: ['koto'] },
      reverb: 0.28,
      added: [],
    }),
    breath: SOFT,
  },
  /** The last guardian: the air of the night he gave the shiki away, turned into a fight. */
  lastGuardian: sunk(
    {
      bpm: 94,
      beatsPerBar: 4,
      reverb: 0.3,
      parts: [
        {
          instrument: 'taiko',
          level: -22,
          pan: 0,
          patterns: {
            a: 'A1/1.5 A1/1.5 A1/1',
            b: 'A1/1.5 A1/0.5 A1/1 D2/1',
          },
          order: 'a a a b  a b a b  a b a b  a b a b',
        },
        {
          instrument: 'bass',
          level: -21,
          pan: 0,
          patterns: {
            d: 'D2/0.75 D2/0.75 A2/0.5 D2/0.75 Eb2/0.75 D2/0.5',
            g: 'G2/0.75 G2/0.75 D3/0.5 G2/0.75 F2/0.75 Eb2/0.5',
            b: 'Bb2/0.75 Bb2/0.75 F2/0.5 Bb2/0.75 A2/0.75 G2/0.5',
            e: 'Eb2/0.75 Eb2/0.75 Bb2/0.5 Eb2/0.75 D2/0.75 Eb2/0.5',
          },
          order: 'd d d e  d g d e  b g d e  d g b e',
        },
        {
          instrument: 'pad',
          level: -28,
          pan: 0,
          patterns: {
            d: 'D2+A2/4',
            g: 'G2+D3/4',
            b: 'Bb2+F3/4',
            e: 'Eb2+Bb2/4',
          },
          order: 'd d d e  d g d e  b g d e  d g b e',
        },
        {
          instrument: 'koto',
          level: -21,
          pan: -0.35,
          patterns: {
            d: 'D3/0.5 A3/0.5 D4/0.5 A3/0.5 Eb4/0.5 D4/0.5 A3/0.5 G3/0.5',
            g: 'G3/0.5 D4/0.5 G4/0.5 D4/0.5 A4/0.5 G4/0.5 Eb4/0.5 D4/0.5',
            b: 'Bb3/0.5 D4/0.5 F4/0.5 D4/0.5 G4/0.5 F4/0.5 D4/0.5 Bb3/0.5',
            e: 'Eb3/0.5 Bb3/0.5 Eb4/0.5 Bb3/0.5 G4/0.5 Eb4/0.5 D4/0.5 Bb3/0.5',
          },
          order: '. . d e  d g d e  b g d e  d g b .',
        },
        {
          instrument: 'flute',
          level: -18,
          pan: 0.25,
          patterns: AIR,
          order: '. . . .  a b c .  d b c .  a b d b',
        },
        {
          instrument: 'bell',
          level: -28,
          pan: 0.5,
          patterns: { a: 'D4/4' },
          order: 'a . . .  a . . .  a . . .  a . . .',
        },
      ],
    },
    2,
  ),
  /** After the player's answer: the air's first three notes, hummed under the door. */
  tomorrow: {
    bpm: 46,
    beatsPerBar: 4,
    reverb: 0.5,
    breath: SOFT,
    parts: [
      {
        instrument: 'flute',
        level: -21,
        pan: 0,
        patterns: { a: LOW_AIR.a },
        order: 'a . . . . .',
      },
      {
        instrument: 'koto',
        level: -25,
        pan: -0.1,
        patterns: { a: 'D3/2 -/2' },
        order: 'a . . . . .',
      },
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { d: 'D2+A2/4' },
        order: 'd d . . . .',
      },
    ],
  },
} as const satisfies Record<string, Score>;

/** Her five notes on the two bars of a fight. */
const HER_FIGHT = { a: 'D4/1.5 A4/1.5 Bb4/1', b: 'G4/2 A4/2' } as const;

/**
 * Year 7 (docs/year-7.md), the darkest: the pieces of year 6, lower and slower again,
 * as things one remembers. The air is without its last note until one of the two
 * endings gives it back.
 */
const LAST = {
  /** The school, from the room next door: the strings, then the flute a bar late, far off. */
  themeLast: sunk(
    {
      bpm: 46,
      beatsPerBar: 4,
      reverb: 0.56,
      parts: [
        {
          instrument: 'pad',
          level: -29,
          pan: 0,
          patterns: { d: 'D2+A2/4', g: 'G2+D3/4', b: 'Bb2+F3/4', e: 'Eb2+Bb2/4' },
          order: 'd d e d  g e d e  d',
        },
        {
          instrument: 'koto',
          level: -20,
          pan: -0.2,
          patterns: { a: LOW_AIR.a, b: LOW_AIR.b, d: LOW_AIR.d, e: 'D3+A3/4' },
          order: 'a b . e  d . b .  e',
        },
        {
          instrument: 'flute',
          level: -26,
          pan: 0.4,
          patterns: { a: AIR.a, b: AIR.b },
          order: '. a . .  . a b .  .',
        },
      ],
    },
    2,
  ),
  /** The hall with nobody in it: what the strings of year 6 still had to say. */
  indoorsLast: {
    ...darken(remains(FIRST_YEARS.indoors, 3, 11, ['koto', 'bass', 'flute']), {
      bpm: 43,
      lower: 6,
      flat: ['E', 'B'],
      rests: { every: 3, of: ['koto', 'flute'] },
      reverb: 0.5,
      added: [],
    }),
    breath: FAINT,
  },
  /** The last nights: the low note a step further down, and longer waits. */
  nightLast: {
    ...darken(remains(FIRST_YEARS.night, 0, 8, ['koto', 'flute']), {
      bpm: 42,
      lower: 6,
      flat: [],
      rests: { every: 5, of: ['koto', 'flute'] },
      reverb: 0.58,
      added: [
        {
          instrument: 'pad',
          level: -26,
          pan: 0,
          patterns: { d: 'G#2+Eb3/4' },
          order: everyBar('d', 8),
        },
      ],
    }),
    breath: FAINT,
  },
  /** Asanagi, that empties: the bottom of the sea came up as far as the houses. */
  coastLast: {
    ...darken(remains(FIRST_YEARS.coast, 8, 19, ['pad', 'koto', 'flute']), {
      bpm: 42,
      lower: 5,
      flat: ['B'],
      rests: { every: 4, of: ['koto'] },
      reverb: 0.54,
      added: [],
    }),
    breath: FAINT,
  },
  /** Once the headmaster has gone too: no flute, and fewer strings. */
  coastBare: darken(remains(FIRST_YEARS.coast, 8, 18, ['pad', 'koto']), {
    bpm: 40,
    lower: 5,
    flat: ['B'],
    rests: { every: 3, of: ['koto'] },
    reverb: 0.58,
    added: [],
  }),
  /** The first lesson, given in turn: the first year's hall, hardly touched. */
  lesson: {
    ...darken(remains(FIRST_YEARS.indoors, 0, 12, ['koto', 'bass', 'flute']), {
      bpm: 66,
      lower: 0,
      flat: [],
      rests: { every: 6, of: ['koto'] },
      reverb: 0.3,
      added: [],
    }),
    breath: SOFT,
  },
  /** The last evening: the wishes of year 6, in a low voice, with all the time there is. */
  eve: {
    ...darken(STILL.wishes, {
      bpm: 60,
      lower: 4,
      flat: [],
      rests: { every: 6, of: ['koto', 'bell'] },
      reverb: 0.42,
      added: [],
    }),
    breath: SOFT,
  },
  /** Up the island for the last time: the tune of each place, one behind the other, over one note. */
  sevenYears: sunk(
    {
      bpm: 56,
      beatsPerBar: 4,
      reverb: 0.48,
      parts: [
        {
          instrument: 'pad',
          level: -29,
          pan: 0,
          patterns: { d: 'D2+A2/4', e: 'Eb2+Bb2/4' },
          order: 'd e d e  d d e d  d e d',
        },
        {
          instrument: 'koto',
          level: -19,
          pan: -0.25,
          patterns: {
            a: LOW_AIR.a,
            b: LOW_AIR.b,
            // The woods, the fields, the coast, the night, the first climax.
            c: 'A3/3 Bb3/0.5 A3/0.5',
            d: 'G3/1 Eb3/1 D3/2',
            f: 'D4/1.5 Eb4/0.5 D4/1 Bb3/1',
            g: 'A3/1 Bb3/0.5 A3/0.5 G3/2',
            i: 'A3/2 G3/0.5 Eb3/0.5 D3/1',
            j: 'A3/2.5 Bb3/0.5 A3/1',
            k: 'A3/2 Bb3/1 A3/1',
            l: 'Eb3/1 D3/3',
          },
          order: 'a c d f  g i j k  l a b',
        },
        {
          instrument: 'flute',
          level: -24,
          pan: 0.35,
          patterns: { a: AIR.a, b: AIR.b, j: 'A4/2.5 Bb4/0.5 A4/1', d: 'G4/1 Eb4/1 D4/2' },
          order: '. . . .  . . j d  . a b',
        },
        step('s . s .  s . s .  s . .'),
      ],
    },
    2,
  ),
  /** Sensei Hoshi: a lullaby. It is even, it is kind, and it never draws breath. */
  lullaby: {
    bpm: 72,
    beatsPerBar: 3,
    reverb: 0.4,
    breath: SOFT,
    parts: [
      {
        instrument: 'taiko',
        level: -26,
        pan: 0,
        patterns: { a: 'A1/3' },
        order: everyBar('a', 16),
      },
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: { d: 'C2+G2/3', g: 'F2+C3/3', b: 'Bb2+F3/3', e: 'Db2+Ab2/3' },
        order: 'd d g d  d g e d  d d g d  b g e d',
      },
      {
        instrument: 'koto',
        level: -19,
        pan: -0.25,
        patterns: {
          a: 'C3/0.5 G3/0.5 C4/0.5 D4/0.5 C4/0.5 G3/0.5',
          b: 'F3/0.5 C4/0.5 F4/0.5 G4/0.5 F4/0.5 C4/0.5',
          e: 'Db3/0.5 Ab3/0.5 Db4/0.5 F4/0.5 Db4/0.5 Ab3/0.5',
        },
        order: 'a a b a  a b e a  a a b a  a b e a',
      },
      {
        instrument: 'flute',
        level: -21,
        pan: 0.25,
        patterns: {
          a: 'G4/1.5 Ab4/0.5 G4/1',
          b: 'F4/0.5 G4/0.5 F4/0.5 Db4/1.5',
          d: 'C5/1 Ab4/0.5 G4/1.5',
        },
        order: '. . . .  a b a b  a b a b  d b d b',
      },
      {
        instrument: 'bell',
        level: -30,
        pan: 0.45,
        patterns: { a: 'C5/3' },
        order: 'a . a .  a . a .  a . a .  a . a .',
      },
    ],
  },
  /** The fights, and the last duel: the first year's, that neither wants to win. */
  battleLast: {
    ...darken(remains(FIRST_YEARS.battle, 4, 24, ['taiko', 'bass', 'koto', 'lead']), {
      bpm: 100,
      lower: 6,
      flat: [],
      rests: { every: 3, of: ['koto'] },
      reverb: 0.34,
      added: [],
    }),
    breath: SOFT,
  },
  /** Machiyoi: her five notes whole at last, and glad. Nothing under them is. */
  machiyoi: sunk(
    {
      bpm: 90,
      beatsPerBar: 4,
      reverb: 0.36,
      parts: [
        {
          instrument: 'taiko',
          level: -21,
          pan: 0,
          patterns: { a: 'A1/1.5 A1/1.5 A1/1', b: 'A1/1.5 A1/0.5 A1/1 D2/1' },
          order: 'a b  a b a b  a b a b  a b a b  a a a b',
        },
        {
          instrument: 'bass',
          level: -21,
          pan: 0,
          patterns: {
            d: 'D2/0.75 D2/0.75 A2/0.5 D2/0.75 Eb2/0.75 D2/0.5',
            g: 'G2/0.75 G2/0.75 D3/0.5 G2/0.75 F2/0.75 Eb2/0.5',
            e: 'Eb2/0.75 Eb2/0.75 Bb2/0.5 Eb2/0.75 D2/0.75 Eb2/0.5',
          },
          order: 'd e  d g d e  d g e d  g e d e  d d e d',
        },
        {
          instrument: 'pad',
          level: -27,
          pan: 0,
          patterns: { d: 'D2+A2/4', g: 'G2+D3/4', e: 'Eb2+Bb2/4' },
          order: 'd e  d g d e  d g e d  g e d e  d d e d',
        },
        {
          instrument: 'koto',
          level: -21,
          pan: -0.35,
          patterns: {
            d: 'D3/0.5 A3/0.5 D4/0.5 A3/0.5 Eb4/0.5 D4/0.5 A3/0.5 G3/0.5',
            g: 'G3/0.5 D4/0.5 G4/0.5 D4/0.5 A4/0.5 G4/0.5 Eb4/0.5 D4/0.5',
            e: 'Eb3/0.5 Bb3/0.5 Eb4/0.5 Bb3/0.5 G4/0.5 Eb4/0.5 D4/0.5 Bb3/0.5',
          },
          order: '. .  d g d e  d g e d  g e d e  . . . .',
        },
        {
          instrument: 'bell',
          level: -21,
          pan: 0.2,
          patterns: HER_FIGHT,
          order: 'a b  a b . .  a b . .  a b a b  a b . .',
        },
        {
          instrument: 'flute',
          level: -19,
          pan: 0.3,
          patterns: { ...HER_FIGHT, c: AIR.a, d: AIR.b, e: AIR.d },
          order: '. .  . . a b  c d a b  e d a b  . . . .',
        },
      ],
    },
    2,
  ),
  /** She goes, and the moon with her: the school's air, opening bar after bar up to its last note. */
  released: {
    bpm: 60,
    beatsPerBar: 4,
    reverb: 0.46,
    breath: SOFT,
    parts: [
      {
        instrument: 'pad',
        level: -27,
        pan: 0,
        patterns: {
          d: 'D2+A2/4',
          e: 'Eb2+Bb2/4',
          g: 'G2+D3/4',
          b: 'B2+F#3/4',
          h: 'D3+A3/4',
        },
        order: 'd e  g e d g  b g h g  h .',
      },
      {
        instrument: 'koto',
        level: -19,
        pan: -0.3,
        patterns: {
          a: 'D3/1 A3/1 D4/2',
          b: 'G3/1 D4/1 Eb4/2',
          c: 'D4/0.5 A4/0.5 D5/0.5 E5/0.5 D5/1 A4/1',
          d: 'G3/0.5 D4/0.5 G4/0.5 A4/0.5 B4/1 G4/1',
          e: 'D3+A3/4',
        },
        order: 'a b  a b a e  c d c d  e .',
      },
      {
        instrument: 'flute',
        level: -20,
        pan: 0.25,
        patterns: {
          a: AIR.a,
          b: AIR.b,
          f: 'A4/2 B4/0.5 A4/1.5',
          g: 'G4/1 A4/0.5 G4/0.5 E4/2',
          c: AIR.c,
          h: 'D5/1.5 B4/0.5 A4/2',
        },
        order: '. .  a b . .  f g h g  c .',
      },
      {
        instrument: 'bell',
        level: -28,
        pan: 0.4,
        patterns: { a: 'D5/4', b: '-/2 A5/2' },
        order: '. .  . . . .  a . b .  a .',
      },
    ],
  },
  /** The one who stays: the same air through a floor. Its last note comes from below. */
  stayed: {
    bpm: 46,
    beatsPerBar: 4,
    reverb: 0.6,
    breath: FAINT,
    parts: [
      {
        instrument: 'pad',
        level: -25,
        pan: 0,
        patterns: { d: 'A2+D3/4', e: 'Bb2+Eb3/4', g: 'G2+D3/4' },
        order: 'd d e  g e d  g e d',
      },
      {
        instrument: 'koto',
        level: -20,
        pan: -0.1,
        patterns: { a: LOW_AIR.a, b: LOW_AIR.b, d: LOW_AIR.d, c: 'D3/4' },
        order: '. a b  d b .  a b c',
      },
      {
        instrument: 'flute',
        level: -28,
        pan: 0.3,
        patterns: { a: AIR.a, b: AIR.b },
        order: '. . a  b . a  . . .',
      },
      {
        instrument: 'bell',
        level: -22,
        pan: 0,
        patterns: { a: 'D4/4' },
        order: '. . .  . . .  . . a',
      },
    ],
  },
} as const satisfies Record<string, Score>;

export const SCORES = {
  ...FIRST_YEARS,
  ...WINTER,
  ...HEIGHTS,
  ...DREAMS,
  ...SPRING,
  ...RAIN,
  ...PARADE,
  ...STILL,
  ...LAST,
} as const satisfies Record<string, Score>;

export type ScoreId = keyof typeof SCORES;

export const SCORE_IDS = Object.keys(SCORES) as ScoreId[];
