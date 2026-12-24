/**
 * The game's sound effects, made from what they are made of (ADR 0013): struck
 * wood, skins and bells, plucked strings, rubbed paper, crushed gravel.
 * Pure: the same sound and variant give the same samples.
 */

/** What is struck rings: each mode is a pitch (× `hz`), its level, and how long it takes to die, in ms. */
export interface Struck {
  readonly kind: 'struck';
  readonly at?: number;
  readonly hz: number;
  readonly modes: readonly (readonly [ratio: number, level: number, ms: number])[];
  /** Starts this many semitones off, then settles within `ms`: a drum's skin, a falling note. */
  readonly bend?: { readonly from: number; readonly ms: number };
  readonly level: number;
}

/** A breath of noise in a band that slides from one pitch to another: a foot, a sleeve, a door. */
export interface Rub {
  readonly kind: 'rub';
  readonly at?: number;
  readonly ms: number;
  /** Share of `ms` spent swelling, 0 to 1. */
  readonly swell: number;
  readonly from: number;
  readonly to: number;
  /** How narrow the band is: 0.5 is wide, 6 nearly whistles. */
  readonly focus: number;
  readonly level: number;
}

/** Many tiny knocks scattered over a while: gravel, dry grass, paper creasing. */
export interface Grains {
  readonly kind: 'grains';
  readonly at?: number;
  readonly ms: number;
  readonly count: number;
  /** Each grain's pitch is drawn between these. */
  readonly low: number;
  readonly high: number;
  readonly grainMs: number;
  readonly level: number;
}

/** A plucked string: the koto. */
export interface Plucked {
  readonly kind: 'plucked';
  readonly at?: number;
  readonly hz: number;
  /** How long it takes to die, in ms. */
  readonly ms: number;
  /** 0.1 is a thumb, 0.8 a nail. */
  readonly bright: number;
  readonly level: number;
}

export type Layer = Struck | Rub | Grains | Plucked;

export interface Foley {
  readonly layers: readonly Layer[];
  /** Share of the sound sent to the room, 0 to 1. */
  readonly room?: number;
  /** How far a variant's pitches may stray, in semitones. 0 keeps a tuned sound in tune. */
  readonly stray: number;
  /** How loud its loudest 50 ms are, in dB under full scale. */
  readonly loudness: number;
}

export const SAMPLE_RATE = 44100;
/** A sound never gets nearer to clipping than this. */
const PEAK = 0.95;
/** The window loudness is measured on, in seconds. */
const WINDOW = 0.05;
const ROOM_TAIL_MS = 450;
const TAU = 2 * Math.PI;

/** Numbers in [0, 1), the same each time for the same seed. */
function randomFrom(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
}

const samplesIn = (ms: number): number => Math.round((ms / 1000) * SAMPLE_RATE);

function lengthOf(layer: Layer): number {
  if (layer.kind === 'struck') return Math.max(...layer.modes.map(([, , ms]) => ms));
  return layer.kind === 'grains' ? layer.ms + layer.grainMs * 4 : layer.ms;
}

/** A band-pass filter whose pitch may move at each sample (state variable, Chamberlin). */
function bandPass(focus: number): (input: number, hz: number) => number {
  let low = 0;
  let band = 0;
  return (input, hz) => {
    const f = 2 * Math.sin((Math.PI * Math.min(hz, SAMPLE_RATE / 7)) / SAMPLE_RATE);
    low += f * band;
    band += f * (input - low - band / focus);
    return band / focus;
  };
}

function strike(out: Float32Array, start: number, layer: Struck): void {
  const { hz, modes, bend, level } = layer;
  for (const [ratio, loud, ms] of modes) {
    if (hz * ratio > SAMPLE_RATE / 2.5) continue;
    const length = samplesIn(ms);
    let phase = 0;
    for (let i = 0; i < length; i++) {
      const off = bend === undefined ? 0 : bend.from * Math.exp((-5 * i) / samplesIn(bend.ms));
      phase += (TAU * hz * ratio * 2 ** (off / 12)) / SAMPLE_RATE;
      // -60 dB at the end, then nothing: the last millisecond closes the sound.
      const fade = Math.min(1, i / 30) * Math.min(1, (length - i) / 44);
      out[start + i] =
        (out[start + i] ?? 0) +
        level * loud * Math.sin(phase) * fade * Math.exp((-6.9 * i) / length);
    }
  }
}

function rub(out: Float32Array, start: number, layer: Rub, random: () => number): void {
  const { ms, swell, from, to, focus, level } = layer;
  const length = samplesIn(ms);
  const filter = bandPass(focus);
  for (let i = 0; i < length; i++) {
    const t = i / length;
    const rise = swell > 0 ? Math.min(1, t / swell) : Math.min(1, i / 30);
    const fall = Math.min(1, (1 - t) / (1 - swell)) ** 2;
    const value = filter(random() * 2 - 1, from * (to / from) ** t);
    out[start + i] = (out[start + i] ?? 0) + level * value * rise * fall;
  }
}

function scatter(out: Float32Array, start: number, layer: Grains, random: () => number): void {
  const { ms, count, low, high, grainMs, level } = layer;
  for (let n = 0; n < count; n++) {
    // Denser at first, as a foot comes down.
    const at = start + samplesIn(ms * random() ** 1.6);
    const hz = low * (high / low) ** random();
    const loud = level * (0.25 + 0.75 * random() ** 2);
    const length = samplesIn(grainMs * (0.6 + random()));
    const filter = bandPass(2.5);
    for (let i = 0; i < length && at + i < out.length; i++) {
      const value = filter(random() * 2 - 1, hz) * (1 - i / length) ** 3;
      out[at + i] = (out[at + i] ?? 0) + loud * value;
    }
  }
}

/** Karplus-Strong, as in the music's koto (synth.ts, which is only for `music:gen`). */
function pluck(out: Float32Array, start: number, layer: Plucked, random: () => number): void {
  const { hz, ms, bright, level } = layer;
  const length = samplesIn(ms);
  const period = SAMPLE_RATE / hz - 0.5;
  const whole = Math.floor(period);
  const part = period - whole;
  const line = new Float32Array(whole + 2);
  let dull = 0;
  for (let i = 0; i < line.length; i++) line[i] = dull += bright * (random() * 2 - 1 - dull);
  const mean = line.reduce((sum, v) => sum + v, 0) / line.length;
  for (let i = 0; i < line.length; i++) line[i] = (line[i] ?? 0) - mean;
  const loss = 10 ** (-3 / ((ms / 1000) * hz));
  let previous = 0;
  for (let i = 0; i < length; i++) {
    const at = i % line.length;
    const a = line[(i + line.length - whole) % line.length] ?? 0;
    const b = line[(i + line.length - whole - 1) % line.length] ?? 0;
    const value = i < line.length ? (line[at] ?? 0) : a * (1 - part) + b * part;
    const next = i < line.length ? value : loss * 0.5 * (value + previous);
    previous = value;
    line[at] = next;
    out[start + i] = (out[start + i] ?? 0) + level * next * Math.min(1, i / 40, (length - i) / 220);
  }
}

/** A small wooden room: echoes going round, duller each time. */
function room(dry: Float32Array, share: number): void {
  const wet = new Float32Array(dry.length);
  for (const ms of [23.1, 29.7, 37.3]) {
    const line = new Float32Array(samplesIn(ms));
    let dull = 0;
    for (let i = 0; i < dry.length; i++) {
      const at = i % line.length;
      const echo = line[at] ?? 0;
      dull += 0.4 * (echo - dull);
      line[at] = (dry[i] ?? 0) + 0.72 * dull;
      wet[i] = (wet[i] ?? 0) + echo / 3;
    }
  }
  const tail = samplesIn(ROOM_TAIL_MS);
  for (let i = 0; i < dry.length; i++) {
    const end = Math.min(1, (dry.length - i) / tail);
    dry[i] = ((dry[i] ?? 0) * (1 - share) + (wet[i] ?? 0) * share) * end;
  }
}

/** The power of the loudest 50 ms. */
export function loudestPower(samples: Float32Array): number {
  const size = Math.round(WINDOW * SAMPLE_RATE);
  const hop = Math.round(size / 4);
  let loudest = 0;
  for (let from = 0; from === 0 || from + size <= samples.length; from += hop) {
    let power = 0;
    for (let i = from; i < from + size; i++) power += (samples[i] ?? 0) ** 2;
    loudest = Math.max(loudest, power / size);
  }
  return loudest;
}

/** Renders one variant of a sound: mono samples at SAMPLE_RATE. */
export function renderFoley(foley: Foley, variant: number): Float32Array {
  const random = randomFrom(variant + 1);
  const share = foley.room ?? 0;
  const ends = foley.layers.map((layer) => (layer.at ?? 0) + lengthOf(layer));
  const out = new Float32Array(
    samplesIn(Math.max(...ends) * 1.08 + 5 + (share > 0 ? ROOM_TAIL_MS : 0)),
  );
  for (const layer of foley.layers) {
    const stray = foley.stray * (random() * 2 - 1);
    const pitch = 2 ** (stray / 12);
    // No two footsteps fall quite alike: the later layers come a little early or late.
    const at = samplesIn((layer.at ?? 0) * (foley.stray > 0 ? 0.92 + 0.16 * random() : 1));
    switch (layer.kind) {
      case 'struck':
        strike(out, at, { ...layer, hz: layer.hz * pitch });
        break;
      case 'plucked':
        pluck(out, at, { ...layer, hz: layer.hz * pitch }, random);
        break;
      case 'rub':
        rub(out, at, { ...layer, from: layer.from * pitch, to: layer.to * pitch }, random);
        break;
      case 'grains':
        scatter(out, at, { ...layer, low: layer.low * pitch, high: layer.high * pitch }, random);
    }
  }
  if (share > 0) room(out, share);
  const peak = out.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  const power = loudestPower(out);
  if (peak === 0 || power === 0) throw new Error('A silent sound');
  // The loudness asked for; the few peaks past the ceiling bend under it, as a struck skin does.
  const gain = Math.sqrt(10 ** (foley.loudness / 10) / power);
  const bends = peak * gain > PEAK;
  for (let i = 0; i < out.length; i++) {
    const value = (out[i] ?? 0) * gain;
    out[i] = bends ? PEAK * Math.tanh(value / PEAK) : value;
  }
  return out;
}
