import Phaser from 'phaser';
import { KEY_PROMPT, OBJECTIVE_NOTE, WASHI_COLORS } from '../../data/ui/washi';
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
import { centred, drawPaper, frame, preloadWashi, washiText } from './washi';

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
 * The key help over the map (#50): « [Enter] Talk » over who the player faces.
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
  /** The prompt as last drawn, to draw again only when it changes. */
  private drawn = '';

  constructor() {
    super(PROMPT_SCENE);
  }

  init(): void {
    this.rows = [];
    this.prompt = null;
    this.drawn = '';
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

  override update(): void {
    const objective = JSON.stringify(this.objective);
    if (objective !== this.noteDrawn) {
      this.noteDrawn = objective;
      this.drawNote(this.objective);
    }
    const wanted = JSON.stringify(this.prompt);
    if (wanted === this.drawn) return;
    this.drawn = wanted;
    this.draw(this.prompt);
  }

  private draw(prompt: Prompt | null): void {
    const g = this.paper.clear();
    const items = prompt?.items ?? [];
    this.rows.forEach(({ key, label }, i) => {
      key.setVisible(i < items.length);
      label.setVisible(i < items.length);
    });
    if (prompt === null) return;
    const { cap, label } = KEY_PROMPT;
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
    drawPaper(g, layout.panel, accentOf(progressOf(this.game).year), { innerLine: false });
    layout.items.forEach((box, i) => {
      const item = written[i];
      if (item === undefined) return;
      const row = (this.rows[i] ??= this.addRow());
      // A keycap: white, ink-bordered, a thicker foot.
      g.fillStyle(WASHI_COLORS.white, 1);
      g.fillRect(box.cap.x, box.cap.y, box.cap.width, box.cap.height);
      frame(g, box.cap, WASHI_COLORS.ink, 1);
      g.fillRect(box.cap.x, box.cap.y + box.cap.height, box.cap.width, 1);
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
    const { cap, label } = KEY_PROMPT;
    const { uiZoom } = this.screen;
    return {
      key: washiText(this, cap.font, cap.size, uiZoom),
      label: washiText(this, label.font, label.size, uiZoom),
    };
  }
}
