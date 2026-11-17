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
 * Where the next voice starts when the old one is at `position`: the same moment,
 * one loop earlier. Both reach the cut (loopEnd for the old, loopStart for the new)
 * together, even if the crossfade fires a frame or a stall late.
 */
export function nextVoiceSeek(position: number, loop: MusicLoop): number {
  return position - (loop.loopEnd - loop.loopStart);
}

/** How far the crossfade is (0 to 1), from the new voice's position and where it started. */
export function crossfadeProgress(position: number, startedAt: number, loop: MusicLoop): number {
  return Math.min(1, Math.max(0, (position - startedAt) / loop.fade));
}

/**
 * Equal-power crossfade: the summed loudness stays constant,
 * where a linear fade dips by about 3 dB halfway.
 */
export function crossfadeGains(progress: number): { fadeOut: number; fadeIn: number } {
  const angle = (Math.min(1, Math.max(0, progress)) * Math.PI) / 2;
  return { fadeOut: Math.cos(angle), fadeIn: Math.sin(angle) };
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
