/**
 * A small synthesiser for the music written in code (data/music/scores.ts, #77).
 * Pure and deterministic: the same score gives the same samples. It runs in
 * `bun run music:gen`, never in the game, which plays the files it writes.
 */

export const INSTRUMENTS = [
  'koto',
  'bass',
  'flute',
  'lead',
  'pad',
  'bell',
  'taiko',
  'wood',
  'rain',
  'wind',
] as const;
export type Instrument = (typeof INSTRUMENTS)[number];

/** One line of a score: patterns of one bar each, and the order they play in. */
export interface Part {
  readonly instrument: Instrument;
  /**
   * How loud it sounds while it plays, in dB (`loudnessOf`), before the whole
   * piece is brought to its peak: only the gaps between parts count.
   */
  readonly level: number;
  /** -1 (left) to 1 (right). */
  readonly pan: number;
  /**
   * A bar per name. Notes are `D4/1` (a note, its length in beats), `D3+A3/2`
   * (together), or `-/1` (a rest).
   */
  readonly patterns: Readonly<Record<string, string>>;
  /** Names of patterns, one per bar, spaced. `.` is an empty bar. */
  readonly order: string;
}

export interface Score {
  readonly bpm: number;
  readonly beatsPerBar: number;
  /** Share of the sound sent to the reverb, 0 to 1. */
  readonly reverb: number;
  /** Heard through a wall: nothing much is left above this pitch, in Hz. */
  readonly muffled?: number;
  readonly parts: readonly Part[];
}

export interface Note {
  /** From the start of the piece, in beats. */
  readonly at: number;
  readonly beats: number;
  /** In Hz. */
  readonly frequency: number;
}

export interface Stereo {
  readonly left: Float64Array;
  readonly right: Float64Array;
}

const SEMITONES: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** The frequency of a note by its name: `A4` is 440 Hz, `Bb3` and `F#5` work too. */
export function frequencyOf(name: string): number {
  const match = /^([A-G])([b#]?)(\d)$/.exec(name);
  const step = SEMITONES[match?.[1] ?? ''];
  if (match === null || step === undefined) throw new Error(`Not a note: "${name}"`);
  const shift = match[2] === 'b' ? -1 : match[2] === '#' ? 1 : 0;
  const midi = 12 * (Number(match[3]) + 1) + step + shift;
  return 440 * 2 ** ((midi - 69) / 12);
}

/** How many bars a score lasts. Throws if its parts do not all last as long. */
export function barsOf(score: Score): number {
  const counts = score.parts.map((part) => part.order.trim().split(/\s+/).length);
  const [first] = counts;
  if (first === undefined) throw new Error('A score needs a part');
  if (counts.some((count) => count !== first)) {
    throw new Error(`Parts of different lengths, in bars: ${counts.join(', ')}`);
  }
  return first;
}

/** Every note of a part. Throws on an unknown pattern, or one that does not fill its bar. */
export function notesOf(part: Part, beatsPerBar: number): Note[] {
  const notes: Note[] = [];
  part.order
    .trim()
    .split(/\s+/)
    .forEach((name, bar) => {
      if (name === '.') return;
      const pattern = part.patterns[name];
      if (pattern === undefined) throw new Error(`${part.instrument}: no pattern "${name}"`);
      let beat = 0;
      for (const token of pattern.trim().split(/\s+/)) {
        const [pitches = '', length = ''] = token.split('/');
        const beats = Number(length);
        if (!(beats > 0)) throw new Error(`${part.instrument} ${name}: no length in "${token}"`);
        if (pitches !== '-') {
          for (const pitch of pitches.split('+')) {
            notes.push({ at: bar * beatsPerBar + beat, beats, frequency: frequencyOf(pitch) });
          }
        }
        beat += beats;
      }
      if (Math.abs(beat - beatsPerBar) > 1e-9) {
        throw new Error(`${part.instrument} ${name}: ${beat} beats in a bar of ${beatsPerBar}`);
      }
    });
  return notes;
}

/** Noise in [-1, 1], the same each time for the same seed. */
function noiseFrom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return (state / 0xffffffff) * 2 - 1;
  };
}

const TAU = 2 * Math.PI;

/** A plucked string (Karplus-Strong): noise going round a delay line that dulls it. */
function pluck(
  frequency: number,
  seconds: number,
  rate: number,
  seed: number,
  brightness: number,
): Float64Array {
  const out = new Float64Array(Math.ceil(seconds * rate));
  // The averaging below delays by half a sample more; the rest is a fraction to interpolate.
  const period = rate / frequency - 0.5;
  const size = Math.floor(period) + 2;
  const line = new Float64Array(size);
  const noise = noiseFrom(seed);
  let dull = 0;
  let mean = 0;
  for (let i = 0; i < size; i++) {
    dull += brightness * (noise() - dull);
    line[i] = dull;
    mean += dull / size;
  }
  // No push at 0 Hz: it would ring as a thump.
  for (let i = 0; i < size; i++) line[i] = (line[i] ?? 0) - mean;
  // Low strings ring longer than high ones; -60 dB after this many seconds.
  const ring = Math.min(6, 700 / frequency + 0.8);
  const loss = 10 ** (-3 / (ring * frequency));
  const whole = Math.floor(period);
  const part = period - whole;
  let previous = 0;
  for (let i = 0; i < out.length; i++) {
    const at = i % size;
    const a = line[(i - whole + size * 2) % size] ?? 0;
    const b = line[(i - whole - 1 + size * 2) % size] ?? 0;
    const value = i < size ? (line[at] ?? 0) : a * (1 - part) + b * part;
    const next = i < size ? value : loss * 0.5 * (value + previous);
    previous = value;
    line[at] = next;
    out[i] = next;
  }
  return out;
}

/** What each instrument sounds like: `seconds` is how long the note is held. */
function voice(
  instrument: Instrument,
  frequency: number,
  seconds: number,
  rate: number,
  seed: number,
): Float64Array {
  if (instrument === 'koto') return pluck(frequency, Math.max(seconds, 2.5), rate, seed, 0.55);
  if (instrument === 'bass') return pluck(frequency, Math.max(seconds, 1.5), rate, seed, 0.18);
  const noise = noiseFrom(seed);
  const tail = {
    flute: 0.18,
    lead: 0.08,
    pad: 1.2,
    bell: 3,
    taiko: 0.9,
    wood: 0.12,
    rain: 1,
    wind: 1.5,
  }[instrument];
  const held = instrument === 'taiko' || instrument === 'wood' || instrument === 'bell';
  const length = Math.ceil((held ? tail : seconds + tail) * rate);
  const out = new Float64Array(length);
  let phase = 0;
  let breath = 0;
  let drop = 0;
  let pitch = 0;
  let band = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const release = held ? 1 : Math.min(1, Math.max(0, (seconds + tail - t) / tail));
    switch (instrument) {
      case 'flute': {
        // A shakuhachi: it scoops up to the note, its vibrato comes late, and it breathes.
        const scoop = -0.7 * Math.exp(-t * 16);
        const vibrato = 0.22 * Math.min(1, Math.max(0, (t - 0.35) * 2)) * Math.sin(TAU * 4.8 * t);
        phase += (TAU * frequency * 2 ** ((scoop + vibrato) / 12)) / rate;
        breath += 0.12 * (noise() - breath);
        const tone = Math.sin(phase) + 0.28 * Math.sin(2 * phase) + 0.12 * Math.sin(3 * phase);
        const attack = Math.min(1, t / 0.07);
        out[i] = (0.42 * tone + breath * (0.35 + 1.1 * Math.exp(-t * 14))) * attack * release ** 2;
        break;
      }
      case 'lead': {
        // The chiptune side (GAME_DESIGN.md §9.3): a soft pulse, from its first harmonics only.
        const vibrato = 0.12 * Math.min(1, t * 4) * Math.sin(TAU * 5.5 * t);
        phase += (TAU * frequency * 2 ** (vibrato / 12)) / rate;
        let tone = 0;
        for (let h = 1; h <= 9 && h * frequency < rate / 2.5; h++) {
          tone += (Math.sin(Math.PI * h * 0.25) / h) * Math.cos(h * phase);
        }
        out[i] = 0.55 * tone * Math.min(1, t / 0.008) * (0.55 + 0.45 * Math.exp(-t * 5)) * release;
        break;
      }
      case 'pad': {
        const attack = Math.min(1, t / 1.1);
        const tone =
          Math.sin(TAU * frequency * t) +
          0.8 * Math.sin(TAU * frequency * 1.003 * t) +
          0.25 * Math.sin(TAU * frequency * 2.001 * t) +
          0.12 * Math.sin(TAU * frequency * 3 * t);
        out[i] = 0.3 * tone * attack * release;
        break;
      }
      case 'bell': {
        // A small temple bell: partials that are not multiples of one another.
        let tone = 0;
        for (const [ratio, level, decay] of [
          [1, 1, 1.6],
          [2.76, 0.5, 2.8],
          [5.4, 0.22, 5],
          [8.93, 0.1, 9],
        ] as const) {
          if (ratio * frequency > rate / 2.2) continue;
          tone += level * Math.sin(TAU * frequency * ratio * t) * Math.exp(-t * decay);
        }
        out[i] = 0.5 * tone * Math.min(1, t / 0.002) * Math.min(1, (tail - t) / 0.2);
        break;
      }
      case 'taiko': {
        // The skin's note falls as it is struck.
        phase += (TAU * frequency * (1 + 1.3 * Math.exp(-t * 28))) / rate;
        breath += 0.25 * (noise() - breath);
        out[i] =
          (Math.sin(phase) * Math.exp(-t * 6.5) + 0.7 * breath * Math.exp(-t * 60)) *
          Math.min(1, t / 0.001) *
          Math.min(1, (tail - t) / 0.1);
        break;
      }
      case 'rain': {
        // A soft hiss, duller the lower its note, and drops that land close by.
        breath += (1 - Math.exp((-TAU * frequency) / rate)) * (noise() - breath);
        band += 0.02 * (breath - band);
        if (noise() > 1 - 14 / rate) {
          drop = 0.3 + 0.3 * noise();
          pitch = frequency * (1.2 + 0.5 * noise());
          phase = 0;
        }
        phase += (TAU * pitch) / rate;
        drop *= Math.exp(-90 / rate);
        // Equal power: one bar's rain melts into the next one's.
        const swell = Math.sin((Math.PI / 2) * Math.min(1, t / tail)) * Math.sqrt(release);
        out[i] = (0.6 * (breath - band) + 0.25 * drop * Math.sin(phase)) * swell;
        break;
      }
      case 'wind': {
        // Noise through a narrow gap: a low breath round its note, with no tune of its own.
        const f =
          2 * Math.sin((Math.PI * frequency * (1 + 0.12 * Math.sin(TAU * 0.13 * t))) / rate);
        breath += f * band;
        band += f * (noise() - breath - 0.12 * band);
        const swell = Math.sin((Math.PI / 2) * Math.min(1, t / tail)) * Math.sqrt(release);
        out[i] = 0.3 * band * swell;
        break;
      }
      case 'wood': {
        const tone = Math.sin(TAU * frequency * t) + 0.5 * Math.sin(TAU * frequency * 2.4 * t);
        out[i] = 0.6 * (tone + 0.4 * noise() * Math.exp(-t * 300)) * Math.exp(-t * 55);
        break;
      }
    }
  }
  return out;
}

/** A room round the piece (Schroeder): echoes going round, then smeared. */
function reverb(input: Float64Array, rate: number, spread: number): Float64Array {
  const out = new Float64Array(input.length);
  for (const ms of [29.7, 37.1, 41.1, 43.7]) {
    const size = Math.round(((ms + spread) / 1000) * rate);
    const line = new Float64Array(size);
    let dull = 0;
    for (let i = 0; i < input.length; i++) {
      const at = i % size;
      const echo = line[at] ?? 0;
      dull += 0.45 * (echo - dull);
      line[at] = (input[i] ?? 0) + 0.8 * dull;
      out[i] = (out[i] ?? 0) + echo / 4;
    }
  }
  for (const ms of [5, 1.7]) {
    const size = Math.round((ms / 1000) * rate);
    const line = new Float64Array(size);
    for (let i = 0; i < out.length; i++) {
      const at = i % size;
      const echo = line[at] ?? 0;
      const value = (out[i] ?? 0) + 0.7 * echo;
      out[i] = echo - 0.7 * value;
      line[at] = value;
    }
  }
  return out;
}

/** What a wall lets through of a loop: twice round, so its start follows from its end. */
function muffle(samples: Float64Array, rate: number, cut: number): void {
  const smoothing = 1 - Math.exp((-TAU * cut) / rate);
  let once = 0;
  let twice = 0;
  for (let i = 0; i < 2 * samples.length; i++) {
    const at = i % samples.length;
    once += smoothing * ((samples[at] ?? 0) - once);
    twice += smoothing * (once - twice);
    if (i >= samples.length) samples[at] = twice;
  }
}

/** Below this pitch, in Hz, the ear hears less and less: loudness leaves it out. */
const EAR_LOW = 120;
/** How often loudness is measured, in seconds. */
const LOUDNESS_WINDOW = 0.1;

/**
 * How loud a sound is while it plays, in dB: the power above the lowest
 * notes, over the windows at most 20 dB under the loudest. Rests do not count,
 * so a part that plays twice in the piece is not taken for a quiet one.
 */
export function loudnessOf(samples: Float64Array, rate: number): number {
  const size = Math.round(LOUDNESS_WINDOW * rate);
  const smoothing = 1 - Math.exp((-TAU * EAR_LOW) / rate);
  const windows: number[] = [];
  let low = 0;
  let power = 0;
  samples.forEach((value, i) => {
    low += smoothing * (value - low);
    power += (value - low) ** 2 / size;
    if ((i + 1) % size === 0) {
      windows.push(power);
      power = 0;
    }
  });
  const loudest = Math.max(...windows);
  const heard = windows.filter((window) => window > loudest / 100);
  return 10 * Math.log10(heard.reduce((sum, window) => sum + window, 0) / heard.length);
}

/** The loudest a rendered piece gets: some room left for the MP3 encoder. */
export const PEAK = 0.84;

/**
 * Renders a score as a loop: what still rings at its end rings on over its
 * start, so the last sample leads into the first.
 */
export function renderScore(score: Score, rate: number): Stereo {
  const length = Math.round(((barsOf(score) * score.beatsPerBar * 60) / score.bpm) * rate);
  const left = new Float64Array(length);
  const right = new Float64Array(length);
  score.parts.forEach((part, index) => {
    const line = new Float64Array(length);
    notesOf(part, score.beatsPerBar).forEach((note, n) => {
      const seconds = (note.beats * 60) / score.bpm;
      const seed = (index + 1) * 7919 + n * 104729;
      const samples = voice(part.instrument, note.frequency, seconds, rate, seed);
      const start = Math.round(((note.at * 60) / score.bpm) * rate);
      const fade = Math.min(samples.length, Math.round(0.03 * rate));
      for (let i = 0; i < samples.length; i++) {
        const at = (start + i) % length;
        const value = (samples[i] ?? 0) * Math.min(1, (samples.length - i) / fade);
        line[at] = (line[at] ?? 0) + value;
      }
    });
    const gain = 10 ** ((part.level - loudnessOf(line, rate)) / 20);
    const angle = ((part.pan + 1) * Math.PI) / 4;
    for (let i = 0; i < length; i++) {
      const value = (line[i] ?? 0) * gain;
      left[i] = (left[i] ?? 0) + value * Math.cos(angle);
      right[i] = (right[i] ?? 0) + value * Math.sin(angle);
    }
  });
  // Twice round, the second kept: by then the room rings as it does in the loop.
  const roomOf = (dry: Float64Array, spread: number): Float64Array => {
    const twice = new Float64Array(2 * length);
    twice.set(dry);
    twice.set(dry, length);
    return reverb(twice, rate, spread).subarray(length);
  };
  if (score.muffled !== undefined) {
    muffle(left, rate, score.muffled);
    muffle(right, rate, score.muffled);
  }
  const roomLeft = roomOf(left, 0);
  const roomRight = roomOf(right, 0.7);
  let peak = 0;
  for (let i = 0; i < length; i++) {
    const wet = score.reverb;
    // A soft ceiling: drums and strings landing together do not set the level alone.
    left[i] = Math.tanh((left[i] ?? 0) * (1 - wet) + (roomLeft[i] ?? 0) * wet);
    right[i] = Math.tanh((right[i] ?? 0) * (1 - wet) + (roomRight[i] ?? 0) * wet);
    peak = Math.max(peak, Math.abs(left[i] ?? 0), Math.abs(right[i] ?? 0));
  }
  if (peak === 0) throw new Error('A silent score');
  for (let i = 0; i < length; i++) {
    left[i] = ((left[i] ?? 0) * PEAK) / peak;
    right[i] = ((right[i] ?? 0) * PEAK) / peak;
  }
  return { left, right };
}
