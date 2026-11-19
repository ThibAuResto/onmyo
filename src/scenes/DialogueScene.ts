import Phaser from 'phaser';
import { DIALOGUES, type DialogueDef, type DialogueId } from '../../data/dialogues';
import { DIALOGUE_BAND, PANEL, WASHI_COLORS } from '../../data/ui/washi';
import { Dialogue } from '../core/dialogue/Dialogue';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { measureText, wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import {
  breath,
  dialogueBand,
  type DialogueBandLayout,
  type UiRect,
} from '../core/ui/dialogueBand';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { fitUiCamera, onScreenResize } from './screen';
import { drawMoon, drawPaper, preloadWashi, washiText } from './washi';
import { showText } from './pixelText';

export const DIALOGUE_SCENE = 'Dialogue';

/** What a scene passes to `scene.launch(DIALOGUE_SCENE, …)`. */
export interface DialogueStart {
  readonly id: DialogueId;
}

/** Typing speed of a line, in characters per second. */
const CHARS_PER_SECOND = 30;

/**
 * The dialogue's ofuda band, drawn over the world (GAME_DESIGN.md §9.1): an
 * accent column with the moon, the speaker's name on a paper tab, the line
 * typed out, and a breathing triangle once it is whole. `confirm` shows the
 * whole line, then the next one, then closes. Texts are looked up by key and
 * wrapped again on every language switch and every resize, mid-line included.
 */
export class DialogueScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private def!: DialogueDef;
  private dialogue!: Dialogue;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private band!: DialogueBandLayout;
  private paper!: Phaser.GameObjects.Graphics;
  private more!: Phaser.GameObjects.Graphics;
  private speaker!: Phaser.GameObjects.Text;
  /** One text object per line: the line pitch is ours, not the font's. */
  private rows: Phaser.GameObjects.Text[] = [];
  /** The current line in the current language, wrapped to the band… */
  private lines: string[] = [];
  /** …and joined back with its line breaks: the text that types out. */
  private typed = '';
  /** Seconds since the current line became whole, for the triangle. */
  private wholeFor = 0;
  /** The confirm that opened the dialogue must not also skip its first line. */
  private opening = true;

  constructor() {
    super(DIALOGUE_SCENE);
  }

  init(data: DialogueStart): void {
    this.def = DIALOGUES[data.id];
    this.opening = true;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    this.dialogue = new Dialogue(this.def.lines, CHARS_PER_SECOND);
    const { text, name } = DIALOGUE_BAND;

    this.paper = this.add.graphics();
    this.more = this.add.graphics();
    this.speaker = washiText(this, name.font, name.size, 1);
    this.rows = Array.from({ length: text.maxLines }, () =>
      washiText(this, text.font, text.size, 1),
    );

    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const object of [this.speaker, ...this.rows]) object.setResolution(layout.uiZoom);
      this.layout();
    });
    const unsubscribe = this.texts.onChange(() => this.layout());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);
  }

  override update(_time: number, delta: number): void {
    if (this.opening) {
      this.opening = false;
    } else if (this.actions.justPressed('confirm')) {
      const result = this.dialogue.confirm();
      if (result === 'end') {
        this.scene.stop();
        return;
      }
      if (result === 'next') this.layout();
    }
    this.dialogue.update(delta / 1000, this.typed.length);
    this.showTyped();
    this.wholeFor = this.dialogue.complete ? this.wholeFor + delta / 1000 : 0;
    const { periodSeconds, faint, sink } = DIALOGUE_BAND.more;
    const now = breath(this.wholeFor, periodSeconds, faint, sink);
    this.more.setVisible(this.dialogue.complete).setAlpha(now.alpha).setY(now.sink);
  }

  /** Places the band for the screen, looks name and line up, and wraps the line. */
  private layout(): void {
    const key = this.dialogue.lineKey;
    if (key === null) return;
    const { text, name } = DIALOGUE_BAND;
    const speaker = this.texts.t(this.def.speaker);
    this.band = dialogueBand(this.screen.ui, measureText(speaker, metricsOf(name.font), name.size));
    showText(this.speaker, speaker);
    // Wrapping the whole line first keeps each word on its line while it types.
    this.lines = wrapText(this.texts.t(key), metricsOf(text.font), text.size, this.band.text.width);
    this.typed = this.lines.join('\n');
    if (this.lines.length > text.maxLines) {
      // The overflow test guards the data; a text it does not know is shown whole, not cut.
      console.warn(
        `Dialogue line ${key} needs ${this.lines.length} lines, the band holds ${text.maxLines}`,
      );
    }
    while (this.rows.length < this.lines.length) {
      this.rows.push(washiText(this, text.font, text.size, this.screen.uiZoom));
    }
    this.draw();
    this.showTyped();
  }

  private draw(): void {
    const { band, column, name, text, more } = this.band;
    const g = this.paper.clear();
    drawPaper(g, band, this.accent);
    this.drawColumn(g, column);
    drawPaper(g, name, this.accent, { innerLine: false });

    // The name sits centred on its tab; the lines on their pitch.
    const nameSize = DIALOGUE_BAND.name;
    this.speaker.setPosition(
      name.x + nameSize.padX,
      name.y + Math.round((name.height - this.speaker.height) / 2),
    );
    this.rows.forEach((row, i) => {
      row.setPosition(
        text.x,
        text.y + i * text.lineHeight + Math.round((text.lineHeight - row.height) / 2),
      );
    });

    const m = this.more.clear();
    const tip = { x: more.x + more.width / 2, y: more.y + more.height };
    m.fillStyle(this.accent.color, 1);
    m.fillTriangle(more.x, more.y, more.x + more.width, more.y, tip.x, tip.y);
    m.lineStyle(1, WASHI_COLORS.ink, 1);
    m.strokeTriangle(more.x, more.y, more.x + more.width, more.y, tip.x, tip.y);
  }

  /** The accent column: an ink edge on its right, the moon, a thin line, a diamond. */
  private drawColumn(g: Phaser.GameObjects.Graphics, column: UiRect): void {
    const { moonSize, moonTop, lineGap, lineAlpha, diamond, diamondBottom } =
      DIALOGUE_BAND.columnMarks;
    const { border } = PANEL;
    const inside = {
      x: column.x + border,
      y: column.y + border,
      height: column.height - 2 * border,
    };
    g.fillStyle(this.accent.color, 1);
    g.fillRect(inside.x, inside.y, column.width - border, inside.height);
    g.fillStyle(WASHI_COLORS.ink, 1);
    g.fillRect(column.x + column.width, inside.y, border, inside.height);

    const centre = column.x + Math.round(column.width / 2);
    const moon = {
      x: centre - moonSize / 2,
      y: column.y + moonTop,
      width: moonSize,
      height: moonSize,
    };
    drawMoon(g, moon, this.accent);
    const diamondTop = column.y + column.height - diamondBottom - diamond;
    const lineTop = moon.y + moonSize + lineGap;
    g.fillStyle(this.accent.moon, lineAlpha);
    g.fillRect(centre, lineTop, 1, diamondTop - lineGap - lineTop);
    g.fillStyle(this.accent.moon, 1);
    const half = diamond / 2;
    g.fillTriangle(
      centre - half,
      diamondTop + half,
      centre + half,
      diamondTop + half,
      centre,
      diamondTop,
    );
    g.fillTriangle(
      centre - half,
      diamondTop + half,
      centre + half,
      diamondTop + half,
      centre,
      diamondTop + diamond,
    );
  }

  private showTyped(): void {
    const shown = this.typed.slice(0, this.dialogue.visibleChars(this.typed.length)).split('\n');
    this.rows.forEach((row, i) => showText(row, shown[i] ?? ''));
  }
}
