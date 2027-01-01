import Phaser from 'phaser';
import { PORTRAIT_FILES, PORTRAIT_SIZE, PORTRAITS, type PortraitDef } from '../../data/characters';
import { DIALOGUES, type DialogueDef, type DialogueId } from '../../data/dialogues';
import { wordsOf } from '../../data/dialogueLines';
import {
  DIALOGUE_BAND,
  dialogueStyle,
  WASHI_COLORS,
  type DialogueBandStyle,
} from '../../data/ui/washi';
import { Dialogue } from '../core/dialogue/Dialogue';
import { playSfx } from '../audio/playSfx';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { Translator } from '../core/i18n/Translator';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { measureText, wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import {
  breath,
  choicePanel,
  dialogueBand,
  type ChoicePanelLayout,
  type DialogueBandLayout,
} from '../core/ui/dialogueBand';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { fitUiCamera, onScreenResize } from './screen';
import {
  centred,
  drawChosen,
  drawCursor,
  drawOfudaColumn,
  drawPaper,
  frame,
  preloadWashi,
  washiText,
} from './washi';
import { showText } from './pixelText';
import { aimOn } from './taps';

export const DIALOGUE_SCENE = 'Dialogue';
/** Emitted on the dialogue's scene events as its last line is confirmed, with the answer picked or null. */
export const DIALOGUE_END = 'dialogue-end';

/**
 * What a scene passes to `scene.launch(DIALOGUE_SCENE, …)`: a dialogue of the
 * data by id, or one put together from it (the ceremony's omikuji).
 */
export type DialogueStart = { readonly id: DialogueId } | { readonly def: DialogueDef };

/** Typing speed of a line, in characters per second. */
const CHARS_PER_SECOND = 30;

/**
 * The dialogue's ofuda band, drawn over the world (GAME_DESIGN.md §9.1): an
 * accent column with the moon, the speaker's portrait and name on paper above
 * it, the line typed out, and a breathing triangle once it is whole. `confirm` shows the
 * whole line, then the next one, then closes; `cancel` closes a long speech at once. Texts are looked up by key and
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
  /** The speaker's portrait, or null for one who has none (#42). */
  private portrait: Phaser.GameObjects.Image | null = null;
  /** One text object per line: the line pitch is ours, not the font's. */
  private rows: Phaser.GameObjects.Text[] = [];
  /** The current page of the line in the current language, wrapped to the band… */
  private lines: string[] = [];
  /** …and joined back with its line breaks: the text that types out. */
  private typed = '';
  /** How much of it the rows show; -1 once they must be written again. */
  private shownChars = -1;
  /** Seconds since the current line became whole, for the triangle. */
  private wholeFor = 0;
  /** The answers' paper, cursor and texts; drawn only while they are offered. */
  private choiceArt!: Phaser.GameObjects.Graphics;
  private choiceRows: Phaser.GameObjects.Text[] = [];
  private panel: ChoicePanelLayout | null = null;
  /**
   * The answer picked, once the dialogue has ended on one; null for a dialogue
   * without answers. Read it on the scene's SHUTDOWN.
   */
  chosen: number | null = null;

  constructor() {
    super(DIALOGUE_SCENE);
  }

  init(data: DialogueStart): void {
    this.def = 'def' in data ? data.def : DIALOGUES[data.id];
    this.chosen = null;
    this.panel = null;
  }

  preload(): void {
    preloadWashi(this);
    const portrait = this.portraitDef();
    if (portrait !== null && !this.textures.exists(portrait.texture)) {
      this.load.image(portrait.texture, PORTRAIT_FILES[portrait.texture]);
    }
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    this.dialogue = new Dialogue(this.def.lines, CHARS_PER_SECOND, this.choiceKeys().length);
    const { text, name, choices } = DIALOGUE_BAND;

    this.paper = this.add.graphics();
    this.more = this.add.graphics();
    const portrait = this.portraitDef();
    // A file that failed to load is reported already: the dialogue goes on without it.
    this.portrait =
      portrait !== null && this.textures.exists(portrait.texture)
        ? this.add.image(0, 0, portrait.texture).setOrigin(0)
        : null;
    if (portrait?.tint !== undefined) this.portrait?.setTint(portrait.tint);
    this.speaker = washiText(this, name.font, name.size, 1);
    this.rows = Array.from({ length: text.maxLines }, () =>
      washiText(this, text.font, text.size, 1),
    );
    this.choiceArt = this.add.graphics().setVisible(false);
    this.choiceRows = this.choiceKeys().map(() =>
      washiText(this, choices.font, choices.size, 1).setVisible(false),
    );

    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const object of [this.speaker, ...this.rows, ...this.choiceRows]) {
        object.setResolution(layout.uiZoom);
      }
      this.layout();
    });
    const unsubscribe = this.texts.onChange(() => this.layout());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);
  }

  override update(_time: number, delta: number): void {
    if (this.skippable && this.actions.justPressed('cancel')) {
      playSfx(this, 'page');
      this.end();
      return;
    }
    // One step per press, before confirm: a slow frame may hold several (#164).
    if (this.dialogue.choosing) {
      const before = this.dialogue.choice;
      for (const move of gridMoves(this.actions)) {
        if (move === 'up' || move === 'down') this.dialogue.move(move);
      }
      if (this.dialogue.choice !== before) this.drawChoices();
    }
    // No guard on the first frame: the launch is processed a frame after the
    // confirm that asked for it, which is gone by then (#69).
    if (this.actions.justPressed('confirm') || this.tapped()) {
      const choosing = this.dialogue.choosing;
      const result = this.dialogue.confirm();
      playSfx(this, choosing ? 'confirm' : 'page');
      if (result === 'end') {
        this.chosen = choosing ? this.dialogue.choice : null;
        this.end();
        return;
      }
      if (result === 'next') this.layout();
    }
    this.dialogue.update(delta / 1000, this.typed.length);
    this.showTyped();
    this.wholeFor = this.dialogue.complete ? this.wholeFor + delta / 1000 : 0;
    const { periodSeconds, faint, sink } = DIALOGUE_BAND.more;
    const now = breath(this.wholeFor, periodSeconds, faint, sink);
    // While the answers are offered, the cursor shows what confirm does: no triangle.
    this.more
      .setVisible(this.dialogue.complete && !this.dialogue.choosing)
      .setAlpha(now.alpha)
      .setY(now.sink);
    this.showChoices(this.dialogue.choosing);
  }

  /**
   * A finger or a click on an answer picks it, one on the band goes on (#486).
   * The mouse over an answer puts the cursor there (#534).
   */
  private tapped(): boolean {
    if (!this.dialogue.choosing) return aimOn(this, this.screen, [this.band.band])?.takes === true;
    const { panel } = this;
    if (panel === null) return false;
    const aim = aimOn(
      this,
      this.screen,
      panel.rows.map(({ rect }) => rect),
    );
    if (aim === null) return false;
    const before = this.dialogue.choice;
    while (this.dialogue.choice !== aim.at) {
      this.dialogue.move(this.dialogue.choice < aim.at ? 'down' : 'up');
    }
    if (this.dialogue.choice !== before) this.drawChoices();
    return aim.takes;
  }

  /** `cancel` ends what is being said: the world says how. */
  get skippable(): boolean {
    return this.scene.isActive() && this.def.skippable === true;
  }

  private end(): void {
    this.events.emit(DIALOGUE_END, this.chosen);
    this.scene.stop();
  }

  private portraitDef(): PortraitDef | null {
    return PORTRAITS[this.def.speaker] ?? null;
  }

  private choiceKeys(): readonly string[] {
    return this.def.choices ?? [];
  }

  /** Shows or hides the answers' panel; drawn again when it first shows. */
  private showChoices(visible: boolean): void {
    if (visible && !this.choiceArt.visible) this.drawChoices();
    this.choiceArt.setVisible(visible);
    for (const row of this.choiceRows) row.setVisible(visible);
  }

  private get style(): DialogueBandStyle {
    return dialogueStyle(this.screen.ui);
  }

  /** Places the band for the screen, looks name and line up, and wraps the line. */
  private layout(): void {
    const key = this.dialogue.lineKey;
    if (key === null) return;
    const { text, name } = this.style;
    const speaker = this.texts.t(this.def.speaker);
    this.band = dialogueBand(
      this.screen.ui,
      measureText(speaker, metricsOf(name.font), name.size),
      this.portrait === null ? null : PORTRAIT_SIZE,
    );
    showText(this.speaker, speaker);
    // Wrapping the whole line first keeps each word on its line while it types.
    const lines = wrapText(
      this.texts.t(key, wordsOf(this.texts, this.def)),
      metricsOf(text.font),
      text.size,
      this.band.text.width,
    );
    // The data's lines hold in the band; at the largest text size, they turn into pages (#137).
    this.dialogue.setPages(Math.ceil(lines.length / text.maxLines));
    const first = this.dialogue.pageIndex * text.maxLines;
    this.lines = lines.slice(first, first + text.maxLines);
    this.typed = this.lines.join('\n');
    this.shownChars = -1;
    this.draw();
    this.showTyped();
    this.layoutChoices();
  }

  /** Looks the answers up in the current language and sizes their panel to the widest. */
  private layoutChoices(): void {
    const keys = this.choiceKeys();
    if (keys.length === 0) return;
    const { font, size } = this.style.choices;
    const widths = keys.map((key, i) => {
      const label = this.texts.t(key);
      const row = this.choiceRows[i];
      if (row !== undefined) showText(row, label);
      return measureText(label, metricsOf(font), size);
    });
    this.panel = choicePanel(this.style, this.band, widths);
    this.drawChoices();
  }

  private drawChoices(): void {
    const panel = this.panel;
    if (panel === null) return;
    const { borderAlpha, cursor } = this.style.choices;
    const g = this.choiceArt.clear();
    drawPaper(g, panel.panel, this.accent, { innerLine: false });
    panel.rows.forEach(({ rect, x }, i) => {
      const text = this.choiceRows[i];
      text?.setPosition(x, centred(rect.y, rect.height, text));
      if (i === this.dialogue.choice) {
        drawChosen(g, rect);
        drawCursor(g, rect.x, rect.y + rect.height / 2, cursor, this.accent);
      } else frame(g, rect, WASHI_COLORS.ink, borderAlpha);
    });
  }

  private draw(): void {
    const { band, column, name, portrait, text, more } = this.band;
    const g = this.paper.clear();
    if (portrait !== null) {
      // Under the band, which hides the foot of its shadow.
      drawPaper(g, portrait.frame, this.accent, { innerLine: false });
      this.portrait?.setPosition(portrait.image.x, portrait.image.y);
    }
    drawPaper(g, band, this.accent);
    drawOfudaColumn(g, column, this.accent);
    drawPaper(g, name, this.accent, { innerLine: false });

    // The name sits centred on its tab; the lines on their pitch.
    const nameSize = this.style.name;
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

  private showTyped(): void {
    const chars = this.dialogue.visibleChars(this.typed.length);
    if (chars === this.shownChars) return;
    this.shownChars = chars;
    const shown = this.typed.slice(0, chars).split('\n');
    this.rows.forEach((row, i) => showText(row, shown[i] ?? ''));
  }
}
