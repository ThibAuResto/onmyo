import Phaser from 'phaser';
import { SETTINGS_PANEL, settingsStyle, WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import { stepVolume, VOLUME } from '../core/audio/volume';
import { LOCALES } from '../core/i18n/locale';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { FRAME_RATES } from '../core/perf/frameRate';
import { gridMoves } from '../core/menu/gridMoves';
import {
  BASE,
  shownTextSize,
  textSizesFor,
  UI_REFERENCE,
  type ScreenLayout,
  type TextSize,
} from '../core/scale';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { SETTINGS_ROWS, settingsLayout, type SettingsRow } from '../core/ui/settingsMenu';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { frameRateOf } from '../perf/installFrameRate';
import { preferencesOf } from '../preferences/installPreferences';
import { progressOf } from '../progress/installProgress';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import {
  centred,
  drawChosen,
  drawCursor,
  drawPaper,
  frame,
  preloadWashi,
  washiText,
} from './washi';
import { stepAt } from '../core/ui/tap';
import { aimOn, closingSeal, crossed, tapAt } from './taps';

export const SETTINGS_SCENE = 'Settings';

/** What a row that holds a setting shows and does. */
interface Setting {
  /** Its value, in the current language. */
  text(): string;
  /** One step to the next value (1) or the one before (-1). */
  step(by: 1 | -1): void;
  /** What a confirm does; a step to the next value when left out. */
  press?(): void;
}

/**
 * The settings (#40), opened from the save menu: up and down pick a row, left
 * and right change its value, at once. Each change is kept on the device
 * (Preferences), so nothing waits for a « save ».
 */
export class SettingsScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private cursor = 0;
  private settings!: Record<Exclude<SettingsRow, 'close'>, Setting>;
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private labels: Phaser.GameObjects.Text[] = [];
  private values: Phaser.GameObjects.Text[] = [];

  constructor() {
    super(SETTINGS_SCENE);
  }

  init(): void {
    this.cursor = 0;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    const { texts } = this;
    const preferences = preferencesOf(this);
    const rate = frameRateOf(this);
    // What a mute gives back, as long as the panel is open.
    let heard = preferences.values.musicVolume || VOLUME.max;
    // Only the sizes that change something on this canvas.
    const sizes = (): TextSize[] => textSizesFor(this.scale.gameSize, BASE, UI_REFERENCE);
    const size = (): TextSize => shownTextSize(sizes(), preferences.values.textSize);
    const setMusic = (musicVolume: number): void => {
      if (musicVolume > 0) heard = musicVolume;
      preferences.set({ musicVolume });
    };
    this.settings = {
      language: {
        text: () => texts.t(`settings.locale.${texts.locale}`),
        step: (by) => texts.setLocale(stepIn(LOCALES, texts.locale, by)),
      },
      textSize: {
        // On a canvas with a single size, say so rather than seem broken.
        text: () => texts.t(`settings.size.${sizes().length > 1 ? size() : 'full'}`),
        step: (by) => {
          if (sizes().length < 2) return;
          preferences.set({ textSize: stepIn(sizes(), size(), by) });
          // Every scene, this one too, fits itself again on the RESIZE this emits.
          this.scale.refresh();
        },
      },
      music: {
        text: () => {
          const percent = preferences.values.musicVolume;
          return percent === 0
            ? texts.t('settings.muted')
            : texts.t('settings.volume', { percent });
        },
        step: (by) => setMusic(stepVolume(preferences.values.musicVolume, by)),
        press: () => setMusic(preferences.values.musicVolume === 0 ? heard : 0),
      },
      frameRate: {
        text: () => {
          const { frameRate } = preferences.values;
          // The automatic choice says which limit it holds now.
          if (frameRate === 'auto') return texts.t('settings.fps.auto', { fps: rate.held });
          return frameRate === 0 ? texts.t('settings.fps.none') : String(frameRate);
        },
        step: (by) => rate.choose(stepIn(FRAME_RATES, preferences.values.frameRate, by)),
      },
    };

    const { header, label, value } = SETTINGS_PANEL;
    this.paper = this.add.graphics();
    this.title = washiText(this, header.title.font, header.title.size, 1);
    this.labels = SETTINGS_ROWS.map(() => washiText(this, label.font, label.size, 1));
    this.values = SETTINGS_ROWS.map(() => washiText(this, value.font, value.size, 1));
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of [this.title, ...this.labels, ...this.values]) {
        text.setResolution(layout.uiZoom);
      }
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      texts.onChange(() => this.layout()),
    );
  }

  override update(): void {
    if (
      this.actions.justPressed('cancel') ||
      this.actions.justPressed('menu') ||
      crossed(this, this.screen, settingsLayout(this.screen.ui).panel)
    ) {
      playSfx(this, 'cancel');
      this.scene.stop();
      return;
    }
    // One step per press: a slow frame may hold several (#107).
    const moves = gridMoves(this.actions);
    for (const move of moves) {
      if (move === 'up' || move === 'down') {
        const count = SETTINGS_ROWS.length;
        this.cursor = (this.cursor + (move === 'down' ? 1 : -1) + count) % count;
      } else this.setting()?.step(move === 'right' ? 1 : -1);
    }
    const tap = this.tapped();
    if (moves.length > 0 || tap === 'moves') {
      playSfx(this, 'menuMove');
      this.layout();
    }
    if (!this.actions.justPressed('confirm') && tap !== 'takes') return;
    playSfx(this, 'confirm');
    const setting = this.setting();
    if (setting === null) this.scene.stop();
    else {
      if (setting.press === undefined) setting.step(1);
      else setting.press();
      this.layout();
    }
  }

  /**
   * A finger or a click on a row (#486): closes, or steps the value by its side.
   * The mouse over it puts the cursor there (#534). Null: nothing changes.
   */
  private tapped(): 'takes' | 'moves' | null {
    const { rows } = settingsLayout(this.screen.ui);
    const aim = aimOn(
      this,
      this.screen,
      rows.map(({ rect }) => rect),
    );
    if (aim === null) return null;
    const moved = aim.at !== this.cursor;
    this.cursor = aim.at;
    if (!aim.takes) return moved ? 'moves' : null;
    const point = tapAt(this, this.screen);
    const box = rows[aim.at];
    if (box === undefined || point === null) return null;
    const setting = this.setting();
    if (setting === null) return 'takes';
    // The arrows stand on both sides of the value.
    const from = Math.min(box.value.x, box.arrows.left.x);
    const value = { ...box.value, x: from, width: box.rect.x + box.rect.width - from };
    // Its name does what a confirm does: mutes the music, or turns to the next value (#539).
    if (point.x < from) return 'takes';
    setting.step(stepAt(value, point));
    return 'moves';
  }

  /** The setting under the cursor, or null on « close ». */
  private setting(): Setting | null {
    return this.settingAt(this.cursor);
  }

  private settingAt(index: number): Setting | null {
    const row = SETTINGS_ROWS[index] ?? 'close';
    return row === 'close' ? null : this.settings[row];
  }

  /** Writes every text and draws the panel. Only on a change: never once a frame. */
  private layout(): void {
    const at = settingsLayout(this.screen.ui);
    const { header, row, cursor } = settingsStyle(this.screen.ui);
    const g = this.paper.clear();
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
    g.fillStyle(WASHI_COLORS.ink, header.lineAlpha);
    g.fillRect(at.headerLine.x, at.headerLine.y, at.headerLine.width, at.headerLine.height);

    showText(this.title, this.texts.t('settings.title'));
    this.title.setPosition(at.title.x, centred(at.title.y, at.title.height, this.title));
    SETTINGS_ROWS.forEach((key, i) => {
      const box = at.rows[i];
      const label = this.labels[i];
      const value = this.values[i];
      if (box === undefined || label === undefined || value === undefined) return;
      const chosen = i === this.cursor;
      if (chosen) drawChosen(g, box.rect);
      else frame(g, box.rect, WASHI_COLORS.ink, row.borderAlpha);
      showText(label, this.texts.t(`settings.${key}`));
      label.setPosition(box.label.x, centred(box.label.y, box.label.height, label));
      const setting = this.settingAt(i);
      showText(value, setting?.text() ?? '');
      value.setPosition(
        Math.round(box.value.x + (box.value.width - value.width) / 2),
        centred(box.value.y, box.value.height, value),
      );
      if (setting !== null) {
        g.fillStyle(chosen ? this.accent.color : WASHI_COLORS.stone, 1);
        arrow(g, box.arrows.left, 'left');
        arrow(g, box.arrows.right, 'right');
      }
      if (chosen) drawCursor(g, box.rect.x, box.rect.y + box.rect.height / 2, cursor, this.accent);
    });
  }
}

/** The value `by` steps after `value` in the list, round it. */
function stepIn<T>(list: readonly T[], value: T, by: number): T {
  return list[(list.indexOf(value) + by + list.length) % list.length] ?? value;
}

/** A small triangle filling `box`, in the current fill. */
function arrow(g: Phaser.GameObjects.Graphics, box: UiRect, to: 'left' | 'right'): void {
  const tip = to === 'left' ? box.x : box.x + box.width;
  const back = to === 'left' ? box.x + box.width : box.x;
  g.fillTriangle(back, box.y, back, box.y + box.height, tip, box.y + box.height / 2);
}
