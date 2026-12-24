import { describe, expect, it } from 'vitest';
import { SFX, SFX_MIX, SFX_RULES, type SfxDef, type SfxId } from '../../../data/audio/sfx';
import { pickVariant, playbackRate, renderSfx, variantSettings } from './sfx';

describe('variantSettings', () => {
  it('spreads the variants around the tuned pitch, the middle one as tuned', () => {
    const tuned = { p_base_freq: 0.5, p_env_decay: 0.2 };
    expect(variantSettings(tuned, 1, 3, 0.02)).toEqual(tuned);
    expect(variantSettings(tuned, 0, 3, 0.02).p_base_freq).toBeCloseTo(0.48);
    expect(variantSettings(tuned, 2, 3, 0.02).p_base_freq).toBeCloseTo(0.52);
    expect(variantSettings(tuned, 2, 3, 0.02).p_env_decay).toBe(0.2);
  });

  it('keeps the pitch within what sfxr can play (0 to 1)', () => {
    expect(variantSettings({ p_base_freq: 0.99 }, 2, 3, 0.02).p_base_freq).toBe(1);
    expect(variantSettings({ p_base_freq: 0.01 }, 0, 3, 0.02).p_base_freq).toBe(0);
  });

  it('starts from sfxr default pitch (0.3) when none is tuned', () => {
    expect(variantSettings({}, 0, 2, 0.02).p_base_freq).toBeCloseTo(0.29);
  });
});

describe('pickVariant', () => {
  it('never picks the same variant twice running', () => {
    expect(pickVariant(3, 0, () => 0)).toBe(1);
    expect(pickVariant(3, 2, () => 0.99)).toBe(0);
    expect(pickVariant(3, null, () => 0.99)).toBe(2);
  });

  it('repeats the only variant there is', () => {
    expect(pickVariant(1, 0, () => 0)).toBe(0);
  });
});

describe('playbackRate', () => {
  it('varies the speed, so the pitch, by up to the spread either way', () => {
    expect(playbackRate(0.04, () => 0)).toBeCloseTo(0.96);
    expect(playbackRate(0.04, () => 0.5)).toBeCloseTo(1);
    expect(playbackRate(0.04, () => 1)).toBeCloseTo(1.04);
  });
});

describe('the game sound effects', () => {
  const variants = Object.entries(SFX).flatMap(([id, def]) =>
    Array.from({ length: def.variants }, (_, i) => {
      const settings = variantSettings(def.settings, i, def.variants, SFX_RULES.variantStep);
      return [`${id} #${i}`, settings] as const;
    }),
  );

  it.each(Object.entries(SFX))('%s has playable rules', (_id, def) => {
    expect(Number.isInteger(def.variants)).toBe(true);
    expect(def.variants).toBeGreaterThanOrEqual(1);
    expect(def.pitchSpread).toBeGreaterThanOrEqual(0);
    expect(def.pitchSpread).toBeLessThan(0.5);
    expect(def.minGapMs).toBeGreaterThanOrEqual(0);
  });

  it.each(variants)('%s is short, audible and never clips', (_name, settings) => {
    const { samples, sampleRate } = renderSfx(settings);
    expect(samples.every(Number.isFinite)).toBe(true);
    // Long enough to be heard on laptop speakers, short enough not to drag.
    expect(samples.length / sampleRate).toBeGreaterThanOrEqual(0.06);
    expect(samples.length / sampleRate).toBeLessThan(1);
    const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
    expect(peak).toBeGreaterThan(0.05);
    expect(peak).toBeLessThanOrEqual(1);
  });
});

/** Noise is drawn at random: one draw swings by 1 dB, the mean of this many does not. */
const DRAWS = 40;

/** How loud a sound reaches the player: its loudest 50 ms, mixed, in dB under full scale. */
function loudness(id: SfxId, volume = 1): number {
  const def: SfxDef = SFX[id];
  const energy = Array.from({ length: DRAWS }, () => loudestEnergy(def));
  const mean = energy.reduce((sum, e) => sum + e, 0) / DRAWS;
  return 10 * Math.log10(mean) + 20 * Math.log10(SFX_MIX[def.family] * volume);
}

/** The energy of the loudest 50 ms of one draw of a sound. */
function loudestEnergy(def: SfxDef): number {
  const { samples, sampleRate } = renderSfx(def.settings);
  const size = Math.min(samples.length, Math.round(sampleRate * 0.05));
  let loudest = 0;
  for (let from = 0; from + size <= samples.length; from += Math.round(size / 4)) {
    const window = samples.slice(from, from + size);
    loudest = Math.max(loudest, window.reduce((sum, s) => sum + s * s, 0) / size);
  }
  return loudest;
}

describe('the mix (#95)', () => {
  it('puts a hit well over the menu cursor, even when its gesture missed', () => {
    expect(loudness('hit') - loudness('menuMove')).toBeGreaterThan(6);
    expect(loudness('hit', SFX_RULES.missedHitVolume)).toBeGreaterThan(loudness('menuMove'));
  });

  it('puts a capture over a hit', () => {
    expect(loudness('capture')).toBeGreaterThan(loudness('hit'));
  });

  it('keeps the footsteps well under everything else, but not lost', () => {
    expect(loudness('menuMove') - loudness('step')).toBeGreaterThan(6);
    expect(loudness('step')).toBeGreaterThan(-42);
  });
});

describe('renderSfx', () => {
  it('renders sfxr settings to samples at their sample rate', () => {
    // A square tone: sustain 0.1 and decay 0.1 last 1000 samples each (setting² × 100 000),
    // give or take one sample at each envelope stage.
    const sound = renderSfx({ wave_type: 0, p_env_sustain: 0.1, p_env_decay: 0.1 });
    expect(sound.sampleRate).toBe(44100);
    expect(Math.abs(sound.samples.length - 2000)).toBeLessThanOrEqual(3);
    expect(sound.samples.some((s) => s !== 0)).toBe(true);
  });

  it('fills the settings left out with sfxr defaults', () => {
    const sound = renderSfx({});
    expect(sound.samples.length).toBeGreaterThan(0);
    expect(sound.samples.every(Number.isFinite)).toBe(true);
  });
});
