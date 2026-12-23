import Phaser from 'phaser';
import { THEME_MUSIC } from '../../data/music/tracks';
import { volumeGain } from '../core/audio/volume';
import {
  checkLoop,
  crossfadeGains,
  crossfadeProgress,
  nextVoiceSeek,
  shouldCrossfade,
} from '../core/audio/musicLoop';
import type { Preferences } from '../core/preferences/Preferences';
import { preferencesOf } from '../preferences/installPreferences';
import { TITLE_SCENE } from './keys';
import { reportLoadErrors } from './loadErrors';

export const MUSIC_SCENE = 'Music';

/** Decoded duration may differ from the data by an MP3 frame or two. */
const DURATION_TOLERANCE = 0.1;

type Voice = Phaser.Sound.WebAudioSound;

/**
 * Plays the theme in a loop, apart from the world so zone changes never cut it.
 * Draws nothing. The file loads once the title is up, so it never delays the first frame.
 * Phaser keeps the sound locked until the player's first key or click.
 * Volumes follow the audio position, not game time: when the sound pauses (blur),
 * the crossfade pauses with it.
 */
export class MusicScene extends Phaser.Scene {
  private preferences!: Preferences;
  private voice: Voice | null = null;
  /** The volume last given to the voice playing alone. */
  private applied = 0;
  /** The voice fading out, and where the current voice started. */
  private fading: { readonly voice: Voice; readonly startedAt: number } | null = null;

  constructor() {
    super({ key: MUSIC_SCENE, active: true });
  }

  /** The theme's volume, as the player set it (#78). */
  private get volume(): number {
    return THEME_MUSIC.volume * volumeGain(this.preferences.values.musicVolume);
  }

  create(): void {
    this.preferences = preferencesOf(this);
    // The crossfade needs Web Audio's exact positions: no music on HTML5 or no-audio.
    if (!(this.sound instanceof Phaser.Sound.WebAudioSoundManager)) return;
    if (this.scene.isActive(TITLE_SCENE)) this.loadTheme();
    else this.scene.get(TITLE_SCENE).events.once(Phaser.Scenes.Events.CREATE, this.loadTheme, this);
  }

  override update(): void {
    const voice = this.voice;
    if (voice === null || !voice.isPlaying) return;
    if (this.fading !== null) {
      const progress = crossfadeProgress(voice.seek, this.fading.startedAt, THEME_MUSIC);
      const { fadeOut, fadeIn } = crossfadeGains(progress);
      this.fading.voice.setVolume(this.volume * fadeOut);
      voice.setVolume(this.volume * fadeIn);
      this.applied = this.volume * fadeIn;
      if (progress >= 1) this.stopFading();
      return;
    }
    // The setting moved: heard at once.
    if (this.applied !== this.volume) {
      this.applied = this.volume;
      voice.setVolume(this.volume);
    }
    if (!shouldCrossfade(voice.seek, THEME_MUSIC)) return;
    const seek = nextVoiceSeek(voice.seek, THEME_MUSIC);
    this.fading = { voice, startedAt: seek };
    this.voice = this.startVoice(seek, 0);
  }

  private loadTheme(): void {
    reportLoadErrors(this);
    this.load.audio(THEME_MUSIC.key, THEME_MUSIC.url);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      // Fail at load, not on the first key press, if the data does not match the file.
      const buffer: unknown = this.cache.audio.get(THEME_MUSIC.key);
      if (!(buffer instanceof AudioBuffer)) throw new Error(`${THEME_MUSIC.url} did not decode`);
      if (Math.abs(buffer.duration - THEME_MUSIC.duration) > DURATION_TOLERANCE) {
        throw new Error(
          `${THEME_MUSIC.url} lasts ${buffer.duration} s, data says ${THEME_MUSIC.duration} s`,
        );
      }
      checkLoop(THEME_MUSIC, buffer.duration);
      const start = () => {
        this.voice = this.startVoice(0, this.volume);
      };
      if (this.sound.locked) this.sound.once(Phaser.Sound.Events.UNLOCKED, start);
      else start();
    });
    this.load.start();
  }

  private startVoice(seek: number, volume: number): Voice {
    const voice = this.sound.add(THEME_MUSIC.key);
    if (!(voice instanceof Phaser.Sound.WebAudioSound)) throw new Error('Web Audio sound expected');
    // If the loop missed the crossfade (stalled game loop) and the file ran out,
    // pick the music up again at the loop start rather than stay silent.
    voice.once(Phaser.Sound.Events.COMPLETE, () => {
      if (this.voice !== voice) return;
      this.stopFading();
      voice.destroy();
      this.voice = this.startVoice(THEME_MUSIC.loopStart, this.volume);
    });
    voice.play({ seek, volume });
    return voice;
  }

  private stopFading(): void {
    this.fading?.voice.destroy();
    this.fading = null;
  }
}
