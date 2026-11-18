import jsfxr from 'jsfxr';

/** sfxr waves: square, sawtooth, sine, noise. */
export type SfxrWave = 0 | 1 | 2 | 3;

/**
 * A sound effect as sfxr.me describes it (its "Copy" JSON fits).
 * Each field left out takes sfxr's default.
 */
export interface SfxrSettings {
  readonly wave_type?: SfxrWave;
  readonly p_env_attack?: number;
  readonly p_env_sustain?: number;
  readonly p_env_punch?: number;
  readonly p_env_decay?: number;
  readonly p_base_freq?: number;
  readonly p_freq_limit?: number;
  readonly p_freq_ramp?: number;
  readonly p_freq_dramp?: number;
  readonly p_vib_strength?: number;
  readonly p_vib_speed?: number;
  readonly p_arp_mod?: number;
  readonly p_arp_speed?: number;
  readonly p_duty?: number;
  readonly p_duty_ramp?: number;
  readonly p_repeat_speed?: number;
  readonly p_pha_offset?: number;
  readonly p_pha_ramp?: number;
  readonly p_lpf_freq?: number;
  readonly p_lpf_ramp?: number;
  readonly p_lpf_resonance?: number;
  readonly p_hpf_freq?: number;
  readonly p_hpf_ramp?: number;
  readonly sound_vol?: number;
  readonly sample_rate?: number;
}

/** sfxr's start frequency when the settings leave it out. */
const SFXR_BASE_FREQ = 0.3;

/**
 * Variant `index` of `count`: the same sound, its pitch shifted by `step`
 * per variant, spread around the tuned one (the middle variant is as tuned).
 */
export function variantSettings(
  settings: SfxrSettings,
  index: number,
  count: number,
  step: number,
): SfxrSettings {
  const offset = (index - (count - 1) / 2) * step;
  if (offset === 0) return settings;
  const pitch = (settings.p_base_freq ?? SFXR_BASE_FREQ) + offset;
  // sfxr plays 0 to 1: the end variants of an extreme sound stay at the edge.
  return { ...settings, p_base_freq: Math.min(1, Math.max(0, pitch)) };
}

/**
 * Which of `count` variants plays next: at random, but never the one that
 * played last, so a repeated sound never sounds stamped. `random` gives [0, 1).
 */
export function pickVariant(count: number, last: number | null, random: () => number): number {
  const pick = Math.min(count - 1, Math.floor(random() * count));
  return count > 1 && pick === last ? (pick + 1) % count : pick;
}

/** A playback speed up to `spread` either side of 1: the pitch moves with it. */
export function playbackRate(spread: number, random: () => number): number {
  return 1 + (random() * 2 - 1) * spread;
}

/** A rendered sound: mono samples in [-1, 1]. */
export interface RenderedSfx {
  readonly samples: readonly number[];
  readonly sampleRate: number;
}

/**
 * Synthesises a sound effect, sfxr style. A noise wave differs a little on each call
 * (sfxr draws its noise at random): render once, play many times.
 */
export function renderSfx(settings: SfxrSettings): RenderedSfx {
  // Missing fields would make NaN samples: start from sfxr's defaults.
  const effect = new jsfxr.SoundEffect(new jsfxr.Params().fromJSON(settings));
  return {
    // Plain numbers: the caller copies them once, straight into its audio buffer.
    samples: effect.getRawBuffer().normalized,
    sampleRate: effect.sampleRate,
  };
}
