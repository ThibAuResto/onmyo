import { describe, expect, it } from 'vitest';
import {
  SFX,
  SFX_MIX,
  SFX_RULES,
  STEP_SOUNDS,
  type SfxFamily,
  type SfxId,
} from '../../../data/audio/sfx';
import { PLANS } from '../../../data/maps/plans';
import atlas from '../../../data/maps/scenery.json';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import { layOut } from '../world/scenery';
import { loudestPower, renderFoley, SAMPLE_RATE } from './foley';
import { pickVariant, playbackRate } from './sfx';

const IDS = Object.keys(SFX) as SfxId[];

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
  const variants = IDS.flatMap((id) =>
    Array.from({ length: SFX[id].variants }, (_, variant) => [id, variant] as const),
  );

  it.each(variants)('%s #%i is short, audible, never clips and ends in silence', (id, variant) => {
    const samples = renderFoley(SFX[id].sound, variant);
    expect(samples.every(Number.isFinite)).toBe(true);
    const seconds = samples.length / SAMPLE_RATE;
    expect(seconds).toBeGreaterThanOrEqual(0.05);
    // The menus and the steps come back all the time: they do not drag. A capture may ring.
    expect(seconds).toBeLessThan(SFX[id].family === 'combat' ? 2.5 : 1.1);
    const peak = samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
    expect(peak).toBeLessThanOrEqual(0.951);
    // No click at either end.
    expect(Math.abs(samples[0] ?? 1)).toBeLessThan(0.02);
    expect(Math.abs(samples.at(-1) ?? 1)).toBeLessThan(0.01);
  });

  it('gives a sound that comes back several versions that differ', () => {
    for (const id of IDS) {
      if (SFX[id].variants < 2) continue;
      expect(renderFoley(SFX[id].sound, 0), id).not.toEqual(renderFoley(SFX[id].sound, 1));
    }
  });

  it('renders the same samples each time', () => {
    expect(renderFoley(SFX.stepGravel.sound, 2)).toEqual(renderFoley(SFX.stepGravel.sound, 2));
  });

  it('has a step for every ground of every zone the player can walk on', () => {
    for (const [zone, plan] of Object.entries(PLANS)) {
      const { blocks, terrain, width, height } = layOut(plan, atlas, LANTERN_DEFAULTS);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (blocks(x, y)) continue;
          expect(STEP_SOUNDS[terrain(x, y)], `${zone}, ${terrain(x, y)}`).toBeDefined();
        }
      }
    }
  });
});

/** How loud a sound reaches the player: its loudest 50 ms, mixed, in dB under full scale. */
function loudness(id: SfxId, volume = 1): number {
  const { sound, family } = SFX[id];
  const power = loudestPower(renderFoley(sound, 0));
  return 10 * Math.log10(power) + 20 * Math.log10(SFX_MIX[family] * volume);
}

describe('the mix (#95)', () => {
  const heard = (family: SfxFamily): number[] =>
    IDS.filter((id) => SFX[id].family === family).map((id) => loudness(id));

  it('puts every sound of the fight over the menus', () => {
    expect(Math.min(...heard('combat'))).toBeGreaterThan(Math.max(...heard('interface')));
  });

  it('makes a landed gesture louder than a missed one', () => {
    expect(loudness('hitStrong')).toBeGreaterThan(loudness('hit') + 1);
    expect(loudness('hurt', SFX_RULES.missedVolume)).toBeLessThan(loudness('hurt'));
  });

  it('keeps the footsteps under the cursor, but not lost', () => {
    expect(loudness('menuMove') - Math.max(...heard('steps'))).toBeGreaterThan(6);
    expect(Math.min(...heard('steps'))).toBeGreaterThan(-42);
  });
});
