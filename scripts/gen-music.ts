/**
 * The music written in code (data/music/scores.ts, #77):
 * - renders each score (src/core/audio/synth.ts) to public/assets/gen/music/<id>.mp3;
 * - writes their lengths to data/music/generated.json, for data/music/tracks.ts.
 * scripts/gen-music.test.ts fails if the files are out of date.
 *
 * Usage: bun run music:gen (needs ffmpeg, for the MP3)
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SCORE_IDS, SCORES, type ScoreId } from '../data/music/scores';
import { renderScore } from '../src/core/audio/synth';

export const GENERATED = 'data/music/generated.json';
const OUT = 'public/assets/gen/music';
const RATE = 44100;
/** The two voices of a loop play the same samples: a short fade hides the join. */
const FADE = 0.2;
/** Past the loop's end, so a late frame still finds sound. */
const SPARE = 0.6;

export interface Generated {
  /** What the files were made from: see `sourceHash`. */
  readonly source: string;
  readonly tracks: Readonly<
    Record<ScoreId, { duration: number; loopStart: number; loopEnd: number; fade: number }>
  >;
}

export const musicPath = (id: ScoreId): string => `${OUT}/${id}.mp3`;

/**
 * A hash of the scores and the synthesiser. Not of the sound: sines differ in
 * their last digits from one JavaScript engine to the next.
 */
export function sourceHash(): string {
  const hash = createHash('sha256').update(JSON.stringify(SCORES));
  return hash.update(readFileSync('src/core/audio/synth.ts', 'utf8')).digest('hex').slice(0, 16);
}

/** 16-bit stereo samples, left and right in turn. */
function pcm(left: Float64Array, right: Float64Array, length: number): Buffer {
  const out = Buffer.alloc(length * 4);
  for (let i = 0; i < length; i++) {
    const at = i % left.length;
    out.writeInt16LE(Math.round((left[at] ?? 0) * 32767), i * 4);
    out.writeInt16LE(Math.round((right[at] ?? 0) * 32767), i * 4 + 2);
  }
  return out;
}

function encode(input: Buffer, path: string): void {
  const args = ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '2'];
  args.push('-i', 'pipe:0', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k', path);
  const { status, stderr, error } = spawnSync('ffmpeg', args, { input });
  if (status !== 0) throw error ?? new Error(`ffmpeg: ${stderr.toString()}`);
}

if (import.meta.main) {
  mkdirSync(OUT, { recursive: true });
  const tracks: Partial<Record<ScoreId, Generated['tracks'][ScoreId]>> = {};
  for (const id of SCORE_IDS) {
    const { left, right } = renderScore(SCORES[id], RATE);
    const loop = left.length / RATE;
    const duration = loop + FADE + SPARE;
    encode(pcm(left, right, Math.round(duration * RATE)), musicPath(id));
    const round = (seconds: number): number => Math.round(seconds * 1e6) / 1e6;
    tracks[id] = {
      duration: round(duration),
      loopStart: FADE,
      loopEnd: round(loop + FADE),
      fade: FADE,
    };
    console.log(musicPath(id), `${loop.toFixed(1)} s`);
  }
  writeFileSync(GENERATED, `${JSON.stringify({ source: sourceHash(), tracks }, null, 2)}\n`);
}
