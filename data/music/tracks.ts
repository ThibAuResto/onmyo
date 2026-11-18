import type { MusicLoop } from '../../src/core/audio/musicLoop';

export interface MusicTrack extends MusicLoop {
  readonly key: string;
  readonly url: string;
  /** Length of the file in seconds. Checked against the decoded sound at load. */
  readonly duration: number;
  /** 0 to 1. Generated tracks come mastered loud (peaks at 0 dBFS). */
  readonly volume: number;
}

/**
 * The game theme, chosen in spike #13 (docs/spikes/13-chiptune-theme.md).
 * Generated with Gemini from a text prompt; commercial use checked by the user.
 * Loop points measured on the file: the full section starts at 12.11 s, the tune
 * fades out after 59 s. Tune them by ear if the cut is heard.
 */
export const THEME_MUSIC: MusicTrack = {
  key: 'music-hidden-shrine',
  url: 'assets/music/path-of-the-hidden-shrine.mp3',
  duration: 62.8,
  loopStart: 12.11,
  loopEnd: 53.27,
  fade: 1.5,
  // Background: well under the sound effects (#14).
  volume: 0.15,
};
