import Phaser from 'phaser';
import {
  FROM_THE_TOP,
  IN_STEP,
  SWITCH_FADE,
  TRACKS,
  type MusicTrack,
  type TrackId,
} from '../../data/music/tracks';
import { musicLevel, wantedMusic } from '../audio/music';
import {
  checkLoop,
  crossfadeGains,
  crossfadeProgress,
  nextVoiceSeek,
  shouldCrossfade,
} from '../core/audio/musicLoop';
import { volumeGain } from '../core/audio/volume';
import type { Preferences } from '../core/preferences/Preferences';
import { preferencesOf } from '../preferences/installPreferences';
import { TITLE_SCENE } from './keys';
import { reportLoadErrors } from './loadErrors';

const MUSIC_SCENE = 'Music';

/** Decoded duration may differ from the data by an MP3 frame or two. */
const DURATION_TOLERANCE = 0.1;

/** A track playing, from one of its two voices. */
interface Playing {
  readonly id: TrackId;
  readonly sound: Phaser.Sound.WebAudioSound;
}

/** The voice giving way to the current one: the same track looping, or another. */
interface Fading extends Playing {
  /** Where the current voice started. */
  readonly startedAt: number;
  readonly seconds: number;
}

/**
 * Plays the track the moment asks for (`wantMusic`, #77) in a loop, apart from
 * the world so a zone change never cuts it. Draws nothing. The first file loads
 * once the title is up, so it never delays the first frame; each other one the
 * first time it is wanted, the current track playing on meanwhile.
 * Phaser keeps the sound locked until the player's first key or click.
 * Volumes follow the audio position, not game time: when the sound pauses (blur),
 * the crossfade pauses with it.
 */
export class MusicScene extends Phaser.Scene {
  private preferences!: Preferences;
  private current: Playing | null = null;
  private fading: Fading | null = null;
  /** The volume last given to the voice playing alone. */
  private applied = 0;
  /** Files asked for, loaded or not: one that failed is not asked for again. */
  private readonly asked = new Set<TrackId>();
  /** Where each track was left. */
  private readonly left = new Map<TrackId, number>();
  private ready = false;

  constructor() {
    super({ key: MUSIC_SCENE, active: true });
  }

  create(): void {
    this.preferences = preferencesOf(this);
    // The crossfade needs Web Audio's exact positions: no music on HTML5 or no-audio.
    if (!(this.sound instanceof Phaser.Sound.WebAudioSoundManager)) return;
    reportLoadErrors(this);
    const start = (): void => {
      this.ready = true;
    };
    if (this.scene.isActive(TITLE_SCENE)) start();
    else this.scene.get(TITLE_SCENE).events.once(Phaser.Scenes.Events.CREATE, start);
  }

  override update(): void {
    if (!this.ready) return;
    const wanted = wantedMusic(this);
    const loaded = this.fetch(wanted);
    if (this.current === null) {
      if (loaded && !this.sound.locked) this.current = this.start(wanted, 0, 1);
      return;
    }
    const { id, sound } = this.current;
    if (!sound.isPlaying) return;
    // One change at a time: a track wanted meanwhile waits for the fade to end.
    if (this.fading !== null) {
      this.fade(this.fading, this.current);
      return;
    }
    if (loaded && wanted !== id) {
      this.left.set(id, sound.seek);
      const inStep = IN_STEP.has(id) && IN_STEP.has(wanted);
      const left = FROM_THE_TOP.has(wanted) ? 0 : (this.left.get(wanted) ?? 0);
      const from = inStep ? sound.seek : left;
      this.change(this.current, wanted, from, SWITCH_FADE);
      return;
    }
    // The setting moved: heard at once.
    const volume = this.volumeOf(id);
    if (this.applied !== volume) {
      this.applied = volume;
      sound.setVolume(volume);
    }
    const track = TRACKS[id];
    if (shouldCrossfade(sound.seek, track)) {
      this.change(this.current, id, nextVoiceSeek(sound.seek, track), track.fade);
    }
  }

  /** A track's volume, as the player set it (#78). */
  private volumeOf(id: TrackId): number {
    const set = volumeGain(this.preferences.values.musicVolume);
    return TRACKS[id].volume * set * musicLevel(this);
  }

  /** True once a track can play; asks for its file the first time. */
  private fetch(id: TrackId): boolean {
    const track: MusicTrack = TRACKS[id];
    if (this.cache.audio.exists(track.key)) return true;
    if (this.asked.has(id)) return false;
    this.asked.add(id);
    this.load.audio(track.key, track.url);
    // Fail at load, not once it should play, if the data does not match the file.
    this.load.once(`${Phaser.Loader.Events.FILE_KEY_COMPLETE}audio-${track.key}`, () => {
      const buffer: unknown = this.cache.audio.get(track.key);
      if (!(buffer instanceof AudioBuffer)) throw new Error(`${track.url} did not decode`);
      if (Math.abs(buffer.duration - track.duration) > DURATION_TOLERANCE) {
        throw new Error(`${track.url} lasts ${buffer.duration} s, data says ${track.duration} s`);
      }
      checkLoop(track, buffer.duration);
    });
    this.load.start();
    return false;
  }

  /** Starts `to` at `seek`, silent, and lets `from` fade out under it. */
  private change(from: Playing, to: TrackId, seek: number, seconds: number): void {
    this.fading = { ...from, startedAt: seek, seconds };
    this.current = this.start(to, seek, 0);
  }

  private fade(from: Fading, to: Playing): void {
    const progress = crossfadeProgress(to.sound.seek, from.startedAt, from.seconds);
    const track: MusicTrack = TRACKS[to.id];
    const same = from.id === to.id && track.seamless === true;
    const { fadeOut, fadeIn } = crossfadeGains(progress, same);
    from.sound.setVolume(this.volumeOf(from.id) * fadeOut);
    this.applied = this.volumeOf(to.id) * fadeIn;
    to.sound.setVolume(this.applied);
    if (progress >= 1) this.stopFading();
  }

  private start(id: TrackId, seek: number, gain: number): Playing {
    const sound = this.sound.add(TRACKS[id].key);
    if (!(sound instanceof Phaser.Sound.WebAudioSound)) throw new Error('Web Audio sound expected');
    // If the loop missed the crossfade (stalled game loop) and the file ran out,
    // pick the music up again at the loop start rather than stay silent.
    sound.once(Phaser.Sound.Events.COMPLETE, () => {
      if (this.current?.sound !== sound) return;
      this.stopFading();
      sound.destroy();
      this.current = this.start(id, TRACKS[id].loopStart, 1);
    });
    this.applied = this.volumeOf(id) * gain;
    sound.play({ seek, volume: this.applied });
    return { id, sound };
  }

  private stopFading(): void {
    this.fading?.sound.destroy();
    this.fading = null;
  }
}
