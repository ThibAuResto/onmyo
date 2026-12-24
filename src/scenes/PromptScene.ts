import Phaser from 'phaser';
import { KEY_PROMPT, OBJECTIVE_NOTE } from '../../data/ui/washi';
import type { Action } from '../core/input/actions';
import type { TextParams, Translator } from '../core/i18n/Translator';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { measureText, wrapText } from '../core/text/textLayout';
import { accentOf } from '../core/ui/accent';
import { keyPrompt } from '../core/ui/keyPrompt';
import { objectiveNote } from '../core/ui/objectiveNote';
import { textsOf } from '../i18n/installI18n';
import { controlNameOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { centred, drawPaper, pebble, preloadWashi, washiText } from './washi';

export const PROMPT_SCENE = 'Prompt';

/** One key and what it does. */
export interface PromptItem {
  readonly action: Action | 'move';
  /** Text key of what it does. */
  readonly label: string;
}

/** What to do next: a text key and its values. */
export interface Objective {
  readonly key: string;
  readonly params: TextParams;
}

/** What the map tells the player to press, over a point of the world view or low on the screen. */
export interface Prompt {
  readonly items: readonly PromptItem[];
  /** In world pixels from the view's top-left corner. */
  readonly at: { readonly x: number; readonly y: number } | 'bottom';
}

/**
 * The key help over the map (#50): « (Space) Talk » over who the player faces.
 * The world says what to show each frame; it is drawn again only on a change.
 */
export class PromptScene extends Phaser.Scene {
  private texts!: Translator;
  private screen!: ScreenLayout;
  private paper!: Phaser.GameObjects.Graphics;
  private rows: { key: Phaser.GameObjects.Text; label: Phaser.GameObjects.Text }[] = [];
  private prompt: Prompt | null = null;
  /** What the story asks for, in the top left corner (#220); null hides it. */
  private objective: Objective | null = null;
  private notePaper!: Phaser.GameObjects.Graphics;
  private noteLines: Phaser.GameObjects.Text[] = [];
  private noteDrawn = '';
  /** How far it has faded in, 0 to 1. */
  private shown = 0;
  /** The prompt as last drawn, to draw again only when it changes. */
  private drawn = '';

  constructor() {
    super(PROMPT_SCENE);
  }

  init(): void {
    this.rows = [];
    this.prompt = null;
    this.drawn = '';
    this.shown = 0;
    this.objective = null;
    this.noteLines = [];
    this.noteDrawn = '';
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.texts = textsOf(this);
    this.paper = this.add.graphics();
    this.notePaper = this.add.graphics();
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const { key, label } of this.rows) {
        key.setResolution(layout.uiZoom);
        label.setResolution(layout.uiZoom);
      }
      for (const line of this.noteLines) line.setResolution(layout.uiZoom);
      this.drawn = '';
      this.noteDrawn = '';
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => {
        this.drawn = '';
        this.noteDrawn = '';
      }),
    );
  }

  /** What to show from now on; null hides it. */
  show(prompt: Prompt | null): void {
    this.prompt = prompt;
  }

  /** The objective to show from now on; null hides it. */
  note(objective: Objective | null): void {
    this.objective = objective;
  }

  override update(_time: number, delta: number): void {
    const objective = JSON.stringify(this.objective);
    if (objective !== this.noteDrawn) {
      this.noteDrawn = objective;
      this.drawNote(this.objective);
    }
    const wanted = JSON.stringify(this.prompt);
    if (wanted !== this.drawn) {
      this.drawn = wanted;
      this.draw(this.prompt);
    }
    this.shown = this.prompt === null ? 0 : Math.min(1, this.shown + delta / KEY_PROMPT.fadeMs);
    this.paper.setAlpha(this.shown);
    for (const { key, label } of this.rows) {
      key.setAlpha(this.shown);
      label.setAlpha(this.shown);
    }
  }

  private draw(prompt: Prompt | null): void {
    const g = this.paper.clear();
    const items = prompt?.items ?? [];
    this.rows.forEach(({ key, label }, i) => {
      key.setVisible(i < items.length);
      label.setVisible(i < items.length);
    });
    if (prompt === null) return;
    const { cap, label, colors, radius, tail } = KEY_PROMPT;
    const written = items.map((item) => ({
      key: controlNameOf(this, this.texts, item.action),
      label: this.texts.t(item.label),
    }));
    const { at } = prompt;
    const perWorld = this.screen.worldZoom / this.screen.uiZoom;
    const layout = keyPrompt(
      this.screen.ui,
      written.map((item) => ({
        key: measureText(item.key, metricsOf(cap.font), cap.size),
        label: measureText(item.label, metricsOf(label.font), label.size),
      })),
      at === 'bottom' ? at : { x: at.x * perWorld, y: at.y * perWorld },
    );
    const { x, y, width, height } = layout.panel;
    // The paper and its tail twice: the sand edge, then the paper inside it.
    const sheet = (color: number, inset: number): void => {
      g.fillStyle(color, 1);
      const inner = {
        x: x + inset,
        y: y + inset,
        width: width - 2 * inset,
        height: height - 2 * inset,
      };
      pebble(g, inner, radius - inset);
      if (layout.tailX === null) return;
      for (let row = 0; row <= tail - inset; row++) {
        const half = tail - inset - row;
        g.fillRect(layout.tailX - half, y + height - inset + row, 2 * half + 1, 1);
      }
    };
    g.fillStyle(colors.shadow, colors.shadowAlpha);
    pebble(g, { x, y: y + 2, width, height }, radius);
    sheet(colors.edge, 0);
    sheet(colors.paper, 1);
    g.fillStyle(colors.light, 1);
    g.fillRect(x + radius, y + 1, width - 2 * radius, 1);
    layout.items.forEach((box, i) => {
      const item = written[i];
      if (item === undefined) return;
      const row = (this.rows[i] ??= this.addRow());
      g.fillStyle(colors.pill, 1);
      pebble(g, box.cap, cap.radius);
      showText(row.key, item.key);
      row.key.setPosition(
        Math.round(box.cap.x + (box.cap.width - row.key.width) / 2),
        centred(box.cap.y, box.cap.height, row.key),
      );
      showText(row.label, item.label);
      row.label.setPosition(box.labelX, centred(layout.panel.y, layout.panel.height, row.label));
    });
  }

  private drawNote(objective: Objective | null): void {
    const g = this.notePaper.clear();
    const { font, size, maxWidth, lineHeight } = OBJECTIVE_NOTE;
    const metrics = metricsOf(font);
    const lines =
      objective === null
        ? []
        : wrapText(this.texts.t(objective.key, objective.params), metrics, size, maxWidth);
    this.noteLines.forEach((line, i) => line.setVisible(i < lines.length));
    if (lines.length === 0) return;
    const shown = lines.map((text, i) => {
      const line = (this.noteLines[i] ??= washiText(this, font, size, this.screen.uiZoom));
      showText(line, text);
      return line;
    });
    // As drawn, not as computed: on a small screen the browser rounds each glyph up.
    const layout = objectiveNote(shown.map((line) => line.width));
    drawPaper(g, layout.panel, accentOf(progressOf(this.game).year), { innerLine: false });
    shown.forEach((line, i) => {
      line.setPosition(layout.textX, centred(layout.lineYs[i] ?? 0, lineHeight, line));
    });
  }

  private addRow(): { key: Phaser.GameObjects.Text; label: Phaser.GameObjects.Text } {
    const { cap, label, colors } = KEY_PROMPT;
    const { uiZoom } = this.screen;
    return {
      key: washiText(this, cap.font, cap.size, uiZoom).setColor(colors.key),
      label: washiText(this, label.font, label.size, uiZoom).setColor(colors.label),
    };
  }
}
