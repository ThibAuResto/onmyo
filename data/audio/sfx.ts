import type { SfxrSettings } from '../../src/core/audio/sfx';

/** Groups of sounds, each with its own volume. */
export type SfxFamily = 'interface' | 'combat' | 'steps';

export interface SfxDef {
  readonly family: SfxFamily;
  /** The sound as tuned on https://sfxr.me: paste its "Copy" JSON here. */
  readonly settings: SfxrSettings;
  /** Versions rendered, each a little higher than the last; never the same twice running. */
  readonly variants: number;
  /** Random speed change on each play (0.04: up to 4 % either way). 0 keeps a tuned sound in tune. */
  readonly pitchSpread: number;
  /** The least time between two plays of this sound, in ms. */
  readonly minGapMs: number;
}

/**
 * Volume of each family, 0 to 1. The music has its own (data/music/tracks.ts).
 * From the most to the least heard (#95, a test measures it): the fight, the
 * menus, then the footsteps, which come back all the time.
 */
export const SFX_MIX: Readonly<Record<SfxFamily, number>> = {
  interface: 0.45,
  combat: 1,
  steps: 0.2,
};

export const SFX_RULES = {
  /** sfxr start-frequency step between two variants of a sound. */
  variantStep: 0.02,
  /** Sounds playing at once; past this, new ones are dropped. */
  maxVoices: 12,
  /**
   * A safety net on the way out, music included: only peaks over the threshold
   * are squeezed. A hard knee (0 dB), so quieter sound passes untouched.
   */
  limiter: { thresholdDb: -6, kneeDb: 0, ratio: 12, attackS: 0.002, releaseS: 0.15 },
  /** An attack whose gesture missed still lands: its hit sound, softer. */
  missedHitVolume: 0.5,
} as const;

/**
 * The game's sound effects, made in code, sfxr style (GAME_DESIGN.md §9.3).
 * Fields left out of `settings` take sfxr's defaults.
 */
export const SFX = {
  /** The menu cursor moves: a short, high blip. */
  menuMove: {
    family: 'interface',
    settings: {
      wave_type: 0,
      // About 80 ms: shorter reads as a click, easy to miss.
      p_env_sustain: 0.1,
      p_env_decay: 0.16,
      p_base_freq: 0.62,
      p_duty: 0.5,
      p_hpf_freq: 0.1,
      sound_vol: 0.25,
    },
    variants: 3,
    pitchSpread: 0.04,
    minGapMs: 60,
  },
  /** The player's attack lands: a low, punchy crack. */
  hit: {
    family: 'combat',
    settings: {
      wave_type: 3,
      p_env_sustain: 0.08,
      p_env_punch: 0.5,
      // About 200 ms: long enough to have some body.
      p_env_decay: 0.3,
      p_base_freq: 0.26,
      p_freq_ramp: -0.35,
      // Noise peaks high, and differs on each render: kept well under clipping.
      sound_vol: 0.22,
    },
    variants: 3,
    pitchSpread: 0.04,
    minGapMs: 100,
  },
  /** A capture holds: a rising chime, kept in tune. */
  capture: {
    family: 'combat',
    settings: {
      wave_type: 0,
      p_env_sustain: 0.3,
      p_env_punch: 0.3,
      p_env_decay: 0.45,
      p_base_freq: 0.4,
      p_arp_mod: 0.45,
      p_arp_speed: 0.55,
      p_duty: 0.3,
      p_vib_strength: 0.08,
      p_vib_speed: 0.4,
      sound_vol: 0.3,
    },
    variants: 1,
    pitchSpread: 0,
    minGapMs: 500,
  },
  /** The player's foot lands on a tile: a soft, dull tap. */
  step: {
    family: 'steps',
    settings: {
      wave_type: 3,
      p_env_sustain: 0.03,
      p_env_decay: 0.17,
      p_base_freq: 0.16,
      p_freq_ramp: -0.2,
      p_lpf_freq: 0.32,
      sound_vol: 0.25,
    },
    variants: 4,
    pitchSpread: 0.08,
    minGapMs: 120,
  },
} as const satisfies Record<string, SfxDef>;

export type SfxId = keyof typeof SFX;
