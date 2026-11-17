import Phaser from 'phaser';
import { THEME_MUSIC } from '../../data/music/tracks';
import { checkLoop, nextVoiceSeek, shouldCrossfade } from '../core/audio/musicLoop';
export const MUSIC_SCENE = 'Music';

type Voice = ReturnType<Phaser.Sound.BaseSoundManager['add']> & { seek: number };

/**
 * Plays the theme in a loop, apart from the world so zone changes never cut it.
 * Draws nothing. Its own loader fetches the file, so the world never waits for the music.
 * Phaser keeps the sound locked until the player's first key or click.
 */
export class MusicScene extends Phaser.Scene {
  private voice: Voice | null = null;

  constructor() {
    super({ key: MUSIC_SCENE, active: true });
  }

  preload(): void {
    this.load.audio(THEME_MUSIC.key, THEME_MUSIC.url);
  }

  create(): void {
    const start = () => {
      const duration = this.cache.audio.get(THEME_MUSIC.key)?.duration;
      if (typeof duration === 'number') checkLoop(THEME_MUSIC, duration);
      this.voice = this.startVoice(0, false);
    };
    if (this.sound.locked) this.sound.once(Phaser.Sound.Events.UNLOCKED, start);
    else start();
  }

  override update(): void {
    const voice = this.voice;
    if (voice === null || !voice.isPlaying || !shouldCrossfade(voice.seek, THEME_MUSIC)) return;
    this.tweens.add({
      targets: voice,
      volume: 0,
      duration: THEME_MUSIC.fade * 1000,
      onComplete: () => voice.destroy(),
    });
    this.voice = this.startVoice(nextVoiceSeek(voice.seek, THEME_MUSIC), true);
  }

  private startVoice(seek: number, fadeIn: boolean): Voice {
    const voice = this.sound.add(THEME_MUSIC.key) as Voice;
    // If the loop missed the crossfade (stalled game loop) and the file ran out,
    // pick the music up again at the loop start rather than stay silent.
    voice.once(Phaser.Sound.Events.COMPLETE, () => {
      if (this.voice !== voice) return;
      voice.destroy();
      this.voice = this.startVoice(THEME_MUSIC.loopStart, false);
    });
    voice.play({ seek, volume: fadeIn ? 0 : THEME_MUSIC.volume });
    if (fadeIn) {
      this.tweens.add({
        targets: voice,
        volume: THEME_MUSIC.volume,
        duration: THEME_MUSIC.fade * 1000,
      });
    }
    return voice;
  }
}
