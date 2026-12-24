import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCORE_IDS, SCORES, type ScoreId } from '../data/music/scores';
import { barsOf, type Score } from '../src/core/audio/synth';
import { GENERATED, musicPath, sourceHash, type Generated } from './gen-music';

describe('music written in code (#77)', () => {
  const generated = JSON.parse(readFileSync(GENERATED, 'utf8')) as Generated;

  it('the committed files are what the code plays (run `bun run music:gen` if not)', () => {
    expect(generated.source).toBe(sourceHash());
    expect(Object.keys(generated.tracks).sort()).toEqual([...SCORE_IDS].sort());
  });

  it.each(SCORE_IDS)('%s: loops on whole bars, in a light file', (id: ScoreId) => {
    const score: Score = SCORES[id];
    const { loopStart, loopEnd } = generated.tracks[id];
    expect(loopEnd - loopStart).toBeCloseTo(
      (barsOf(score) * score.beatsPerBar * 60) / score.bpm,
      3,
    );
    expect(statSync(musicPath(id)).size).toBeLessThan(600_000);
  });
});
