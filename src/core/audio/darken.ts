import type { Part, Score } from './synth';

/** How a piece grows darker with the years (docs/year-4.md): the same tune, not another. */
export interface Mood {
  /** Its new speed. */
  readonly bpm: number;
  /** How many semitones lower. */
  readonly lower: number;
  /** Notes brought down a semitone first, which closes an open scale: `E` becomes `Eb`. */
  readonly flat: readonly string[];
  /** One bar in so many falls silent, for the parts named: room to breathe. */
  readonly rests: { readonly every: number; readonly of: readonly Part['instrument'][] };
  readonly reverb: number;
  /** Parts of its own, as many bars long as the piece. */
  readonly added: readonly Part[];
}

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'] as const;
const NOTE = /([A-G][b#]?)(\d)/g;
const STEPS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const stepOf = (name: string): number =>
  (STEPS[name.charAt(0)] ?? 0) + (name.endsWith('b') ? -1 : name.endsWith('#') ? 1 : 0);

/** The pattern with each of its notes moved down. */
function lowered(pattern: string, { lower, flat }: Pick<Mood, 'lower' | 'flat'>): string {
  return pattern.replace(NOTE, (_, name: string, octave: string) => {
    const at = Number(octave) * 12 + stepOf(name) - (flat.includes(name) ? 1 : 0) - lower;
    return `${NAMES[((at % 12) + 12) % 12] ?? name}${Math.floor(at / 12)}`;
  });
}

function darkened(part: Part, mood: Mood): Part {
  // A drum has no scale: it stays where it is.
  const drum = part.instrument === 'taiko' || part.instrument === 'wood';
  const { every, of } = mood.rests;
  const bars = part.order
    .trim()
    .split(/\s+/)
    .map((name, bar) => (of.includes(part.instrument) && (bar + 1) % every === 0 ? '.' : name));
  const played = Object.entries(part.patterns).filter(([name]) => bars.includes(name));
  return {
    ...part,
    patterns: Object.fromEntries(
      played.map(([name, notes]) => [name, drum ? notes : lowered(notes, mood)]),
    ),
    order: bars.join(' '),
  };
}

export function darken(score: Score, mood: Mood): Score {
  return {
    bpm: mood.bpm,
    beatsPerBar: score.beatsPerBar,
    reverb: mood.reverb,
    parts: [...score.parts.map((part) => darkened(part, mood)), ...mood.added],
  };
}
