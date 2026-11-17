/**
 * Where a music file loops, in seconds. The track plays from 0 once (intro included),
 * then loops [loopStart, loopEnd) forever with a crossfade of `fade` seconds,
 * so the fade-out and silence at the end of the file are never heard.
 */
export interface MusicLoop {
  readonly loopStart: number;
  readonly loopEnd: number;
  readonly fade: number;
}

/** True once the playing voice reaches the start of the crossfade. */
export function shouldCrossfade(position: number, loop: MusicLoop): boolean {
  return position >= loop.loopEnd - loop.fade;
}

/**
 * Where the next voice starts. It fades in while the old one fades out,
 * and both reach the cut point (loopEnd for the old, loopStart for the new) together.
 */
export function reentrySeek(loop: MusicLoop): number {
  return loop.loopStart - loop.fade;
}

/** Throws if the loop does not fit a sound of `duration` seconds. */
export function checkLoop(loop: MusicLoop, duration: number): void {
  if (loop.loopStart < loop.fade) {
    throw new Error(`loopStart (${loop.loopStart}) must leave room for the fade (${loop.fade})`);
  }
  if (loop.loopEnd - loop.loopStart < 2 * loop.fade) {
    throw new Error('Loop too short for its crossfade');
  }
  if (loop.loopEnd > duration) {
    throw new Error(`loopEnd (${loop.loopEnd}) is past the end of the sound (${duration})`);
  }
}
