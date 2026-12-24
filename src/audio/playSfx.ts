import Phaser from 'phaser';
import { SFX, SFX_MIX, SFX_RULES, type SfxId } from '../../data/audio/sfx';
import { SfxGate } from '../core/audio/SfxGate';
import { makeupCompensation } from '../core/audio/limiter';
import { renderFoley, SAMPLE_RATE } from '../core/audio/foley';
import { pickVariant, playbackRate } from '../core/audio/sfx';

type Manager = Phaser.Sound.WebAudioSoundManager;

/** What the sound effects remember, per sound manager. */
interface SfxState {
  readonly gate: SfxGate;
  readonly lastVariant: Map<SfxId, number>;
  /** Phaser's master node the limiter hangs on: Phaser may rebuild it. */
  limitedNode: GainNode | null;
}

const states = new WeakMap<Manager, SfxState>();

const cacheKey = (id: SfxId, variant: number): string => `sfx-${id}-${variant}`;

/**
 * Renders every variant of every sound once the browser lets sound play
 * (the player's first key or click), so no play renders in its own frame,
 * and the boot stays free of it. One at a time, so no frame waits for them all;
 * nothing to download.
 * Web Audio only, like the music: without it, the game runs silent.
 */
export function installSfx(game: Phaser.Game): void {
  const sound = game.sound;
  if (!(sound instanceof Phaser.Sound.WebAudioSoundManager)) return;
  const warm = (): void => {
    const left = (Object.keys(SFX) as SfxId[]).flatMap((id) =>
      Array.from({ length: SFX[id].variants }, (_, variant) => ({ id, variant })),
    );
    let gone = false;
    game.events.once(Phaser.Core.Events.DESTROY, () => (gone = true));
    const next = (): void => {
      const one = left.shift();
      if (one === undefined || gone) return;
      rendered(game.cache.audio, sound, one.id, one.variant);
      setTimeout(next, 0);
    };
    next();
  };
  if (sound.locked) sound.once(Phaser.Sound.Events.UNLOCKED, warm);
  else game.events.once(Phaser.Core.Events.READY, warm);
}

/**
 * Plays a sound effect (GAME_DESIGN.md §9.3): one of its variants,
 * never the last one, at a slightly random pitch, unless the same sound just
 * played or too many already play. `volume` scales its family's.
 * Silent without Web Audio. Silent too while the browser keeps the sound
 * locked: the sound would wait for the unlock, then play late.
 */
export function playSfx(scene: Phaser.Scene, id: SfxId, volume = 1): void {
  const sound = scene.sound;
  if (!(sound instanceof Phaser.Sound.WebAudioSoundManager) || sound.locked) return;
  const def = SFX[id];
  const state = stateOf(sound);
  if (!state.gate.tryStart(id, performance.now(), def.minGapMs)) return;
  const variant = pickVariant(def.variants, state.lastVariant.get(id) ?? null, Math.random);
  state.lastVariant.set(id, variant);

  const voice = sound.add(rendered(scene.cache.audio, sound, id, variant));
  voice.once(Phaser.Sound.Events.DESTROY, () => state.gate.ended());
  voice.once(Phaser.Sound.Events.COMPLETE, () => voice.destroy());
  const started = voice.play({
    volume: SFX_MIX[def.family] * volume,
    rate: playbackRate(def.pitchSpread, Math.random),
  });
  if (!started) voice.destroy();
}

function stateOf(sound: Manager): SfxState {
  let state = states.get(sound);
  if (state === undefined) {
    state = { gate: new SfxGate(SFX_RULES.maxVoices), lastVariant: new Map(), limitedNode: null };
    states.set(sound, state);
  }
  if (state.limitedNode !== sound.masterVolumeNode) {
    addLimiter(sound);
    state.limitedNode = sound.masterVolumeNode;
  }
  return state;
}

/** Hangs the limiter (and the gain that undoes its makeup) on Phaser's way out. */
function addLimiter(sound: Manager): void {
  const { context, masterVolumeNode } = sound;
  const rules = SFX_RULES.limiter;
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = rules.thresholdDb;
  limiter.knee.value = rules.kneeDb;
  limiter.ratio.value = rules.ratio;
  limiter.attack.value = rules.attackS;
  limiter.release.value = rules.releaseS;
  const level = context.createGain();
  level.gain.value = makeupCompensation(rules.thresholdDb, rules.ratio);
  masterVolumeNode.disconnect();
  masterVolumeNode.connect(limiter).connect(level).connect(context.destination);
}

/** The cache key of a variant, rendered into the cache on first use. */
function rendered(
  cache: Phaser.Cache.BaseCache,
  sound: Manager,
  id: SfxId,
  variant: number,
): string {
  const key = cacheKey(id, variant);
  if (cache.exists(key)) return key;
  const def = SFX[id];
  const samples = renderFoley(def.sound, variant);
  const buffer = sound.context.createBuffer(1, samples.length, SAMPLE_RATE);
  buffer.getChannelData(0).set(samples);
  cache.add(key, buffer);
  return key;
}
