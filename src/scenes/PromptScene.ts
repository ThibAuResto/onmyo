import Phaser from 'phaser';
import { KEY_PROMPT, OBJECTIVE_NOTE, SIGN } from '../../data/ui/washi';
import type { Action } from '../core/input/actions';
import type { TextParams, Translator } from '../core/i18n/Translator';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { measureText, wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { keyPrompt, type PromptAnchor } from '../core/ui/keyPrompt';
import { clearOfPlayer, objectiveNote, signLayout, signsTop } from '../core/ui/objectiveNote';
import { savedScroll, scrollAt } from '../core/ui/savedScroll';
import { Sign } from '../core/ui/Sign';
import { textsOf } from '../i18n/installI18n';
import { controlNameOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { press } from '../input/installMouse';
import { wantsStill } from './motion';
import { showText } from './pixelText';
import { drawScroll } from './savedScrollArt';
import { fitUiCamera, onScreenResize } from './screen';
import { aimOn } from './taps';
import { centred, drawPaper, pebble, preloadWashi, washiText } from './washi';

export const PROMPT_SCENE = 'Prompt';

/** One key and what it does. */
interface PromptItem {
  readonly action: Action | 'move';
  /** Text key of what it does. */
  readonly label: string;
}

/** What to do next: a text key and its values. */
export interface Objective {
  readonly key: string;
  /** Why it is asked for, under it: a text key. */
  readonly why?: string;
  readonly params: TextParams;
}

/** What the map tells the player to press, over a point of the world view or low on the screen. */
export interface Prompt {
  readonly items: readonly PromptItem[];
  /** In world pixels from the view's top-left corner. */
  readonly at: PromptAnchor;
  /** A gesture: only the key's press is dated, so a click on it does nothing. */
  readonly gesture?: boolean;
}

/** A spell of the map, in the corner (#335), or the menu while the mouse is used (#534). */
export interface Spell {
  readonly action: 'reveal' | 'light' | 'menu';
  /** Text key: what it does, or that it found nothing. */
  readonly label: string;
  /** 0 to 1: at 1, it may be cast again. */
  readonly ready: number;
}

/** A paper of the corner, its texts and what it says: they shake as one. */
interface Corner {
  readonly box: Phaser.GameObjects.Container;
  readonly paper: Phaser.GameObjects.Graphics;
  readonly rows: Row[];
  spell: Spell | null;
  drawn: string;
  /** What is left of the shake of a press too early, in ms. */
  shakeMs: number;
  /** Where its paper is, as last laid. */
  at: UiRect | null;
}

interface Row {
  readonly key: Phaser.GameObjects.Text;
  readonly label: Phaser.GameObjects.Text;
}

/** A sign and what draws it. */
interface DrawnSign {
  /** Text key of what it says. */
  key: string;
  readonly sign: Sign;
  readonly paper: Phaser.GameObjects.Graphics;
  readonly text: Phaser.GameObjects.Text;
}

/**
 * The key help over the map (#50): « (Space) Talk » over who the player faces.
 * The world says what to show each frame; it is drawn again only on a change.
 */
export class PromptScene extends Phaser.Scene {
  private texts!: Translator;
  private screen!: ScreenLayout;
  private paper!: Phaser.GameObjects.Graphics;
  private rows: Row[] = [];
  /** What a click on the prompt presses, and where, as last laid. */
  private keys: { readonly action: Action; readonly box: UiRect }[] = [];
  private prompt: Prompt | null = null;
  /** The spells in the corner, one paper under the other. */
  private corners: Corner[] = [];
  /** What the story asks for, in the top left corner (#220); null hides it. */
  private objective: Objective | null = null;
  private notePaper!: Phaser.GameObjects.Graphics;
  private noteLines: Phaser.GameObjects.Text[] = [];
  private whyLines: Phaser.GameObjects.Text[] = [];
  private noteDrawn = '';
  /** Where the player is (#338), as a text key; null while nothing may show. */
  private place: string | null = null;
  /** The sign under the objective: the place. */
  private placeSign!: DrawnSign;
  /** The save, in the bottom right corner (#481). */
  private savedSign!: DrawnSign;
  private savedDrawn = '';
  /** It says what it is: only the first time of a game. */
  private savedTells = false;
  private signsDrawn = '';
  /** Where it starts, under the objective as last drawn. */
  private signsTop = signsTop(null);
  /** How long the save is not said again, in ms. */
  private savedRestMs = 0;
  /** The game was written: to say at the next frame. */
  private savedNow = false;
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
    this.whyLines = [];
    this.noteDrawn = '';
    this.place = null;
    this.signsDrawn = '';
    this.savedRestMs = 0;
    this.savedNow = false;
    this.savedDrawn = '';
    this.savedTells = false;
    this.corners = [];
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.texts = textsOf(this);
    this.paper = this.add.graphics();
    this.notePaper = this.add.graphics();
    this.placeSign = this.addSign();
    this.savedSign = this.addSign();
    this.savedSign.key = 'save.done';
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const { key, label } of [...this.rows, ...this.corners.flatMap((c) => c.rows)]) {
        key.setResolution(layout.uiZoom);
        label.setResolution(layout.uiZoom);
      }
      for (const line of [...this.noteLines, ...this.whyLines]) line.setResolution(layout.uiZoom);
      for (const { text } of [this.placeSign, this.savedSign]) text.setResolution(layout.uiZoom);
      this.redraw();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.redraw()),
    );
  }

  /** Every paper is out of date: the screen or the language changed. */
  private redraw(): void {
    this.drawn = '';
    this.noteDrawn = '';
    this.signsDrawn = '';
    this.savedDrawn = '';
    for (const corner of this.corners) corner.drawn = '';
  }

  /** What to show from now on; null hides it. */
  show(prompt: Prompt | null): void {
    this.prompt = prompt;
  }

  /** The objective to show from now on; null hides it. */
  note(objective: Objective | null): void {
    this.objective = objective;
  }

  /** Where the player is, as a text key: said for a while each time it changes. Null hides it. */
  where(place: string | null): void {
    this.place = place;
  }

  /** The game was just written: said for a while, but not at every door. */
  saved(): void {
    this.savedNow = true;
  }

  /** The spells to show from now on, from the top; none hides them. */
  spells(spells: readonly Spell[]): void {
    while (this.corners.length < spells.length) this.corners.push(this.addCorner());
    this.corners.forEach((corner, i) => (corner.spell = spells[i] ?? null));
  }

  /** The spell was asked for before it was ready. */
  refuse(action: Spell['action']): void {
    const corner = this.corners.find(({ spell }) => spell?.action === action);
    if (corner !== undefined && !wantsStill()) corner.shakeMs = KEY_PROMPT.spell.shakeMs;
  }

  override update(_time: number, delta: number): void {
    const objective = JSON.stringify(this.objective);
    if (objective !== this.noteDrawn) {
      this.noteDrawn = objective;
      this.drawNote(this.objective);
    }
    this.updateSigns(delta);
    this.corners.forEach((corner, i) => this.updateSpell(corner, i, delta));
    const wanted = JSON.stringify(this.prompt);
    if (wanted !== this.drawn) {
      this.drawn = wanted;
      this.draw(this.prompt);
    }
    this.clicked();
    this.shown = this.prompt === null ? 0 : Math.min(1, this.shown + delta / KEY_PROMPT.fadeMs);
    this.paper.setAlpha(this.shown);
    for (const { key, label } of this.rows) {
      key.setAlpha(this.shown);
      label.setAlpha(this.shown);
    }
  }

  /** A click, or a finger, on what names a key presses it (#534). */
  private clicked(): void {
    const { gap } = KEY_PROMPT.spell;
    const corners = this.corners.flatMap(({ spell, at }, i) =>
      spell === null || at === null
        ? []
        : [{ action: spell.action, box: { ...at, y: at.y + i * (KEY_PROMPT.height + gap) } }],
    );
    const all = [...(this.prompt === null ? [] : this.keys), ...corners];
    const aim = aimOn(
      this,
      this.screen,
      all.map(({ box }) => box),
    );
    const key = aim === null ? undefined : all[aim.at];
    if (aim?.takes === true && key !== undefined) press(this.game, key.action);
  }

  private updateSigns(delta: number): void {
    this.savedRestMs = Math.max(0, this.savedRestMs - delta);
    if (this.savedNow && this.savedRestMs === 0) {
      this.savedRestMs = SIGN.savedRestMs;
      this.savedSign.sign.say();
      const progress = progressOf(this.game);
      this.savedTells = !progress.has('scrollTold');
      progress.live('scrollTold');
    }
    this.savedNow = false;
    const { place, placeSign } = this;
    if (place !== null && place !== placeSign.key) {
      placeSign.key = place;
      placeSign.sign.say();
    }
    for (const { sign, paper, text } of [placeSign, this.savedSign]) {
      sign.update(delta, place !== null);
      paper.setAlpha(sign.alpha);
      text.setAlpha(sign.alpha);
    }
    this.updateSaved();
    if (!placeSign.sign.busy) return;
    const wanted = JSON.stringify([this.signsTop, placeSign.key]);
    if (wanted === this.signsDrawn) return;
    this.signsDrawn = wanted;
    showText(placeSign.text, this.texts.t(placeSign.key));
    const { panel, textX, lineY } = signLayout(placeSign.text.width, this.signsTop);
    drawPaper(placeSign.paper.clear(), panel, this.accent(), { innerLine: false });
    placeSign.text.setPosition(textX, centred(lineY, SIGN.lineHeight, placeSign.text));
  }

  /** The scroll, drawn again only as it is written. */
  private updateSaved(): void {
    const { sign, paper, text, key } = this.savedSign;
    if (!sign.busy) return;
    const writing = scrollAt(sign.ageMs);
    const wanted = JSON.stringify([writing, this.savedTells]);
    if (wanted === this.savedDrawn) return;
    this.savedDrawn = wanted;
    showText(text, this.savedTells ? this.texts.t(key) : '');
    const at = savedScroll(this.screen.ui, this.savedTells ? text.width : null);
    paper.clear();
    if (at.panel !== null) {
      drawPaper(paper, at.panel, this.accent(), { innerLine: false });
      text.setPosition(at.textX, centred(at.panel.y, at.panel.height, text));
    }
    drawScroll(paper, at.icon, writing, this.accent());
  }

  private accent(): Accent {
    return accentOf(progressOf(this.game).year);
  }

  private addSign(): DrawnSign {
    const paper = this.add.graphics();
    return { key: '', sign: new Sign(), paper, text: washiText(this, SIGN.font, SIGN.size, 1) };
  }

  private addCorner(): Corner {
    const paper = this.add.graphics();
    const box = this.add.container(0, 0, paper);
    return { box, paper, rows: [], spell: null, drawn: '', shakeMs: 0, at: null };
  }

  private updateSpell(corner: Corner, place: number, delta: number): void {
    const { shakeMs, shakePx, gap } = KEY_PROMPT.spell;
    corner.shakeMs = Math.max(0, corner.shakeMs - delta);
    const left = corner.shakeMs / shakeMs;
    corner.box.setPosition(
      Math.round(Math.sin(left * Math.PI * 6) * left * shakePx),
      place * (KEY_PROMPT.height + gap),
    );
    const { spell } = corner;
    // Drawn again as its ink moves, not at each frame.
    const wanted = JSON.stringify(
      spell && [spell.action, spell.label, Math.floor(spell.ready * 60)],
    );
    if (wanted === corner.drawn) return;
    corner.drawn = wanted;
    this.drawSpell(corner, spell);
  }

  private drawSpell(corner: Corner, spell: Spell | null): void {
    const { box, paper, rows } = corner;
    box.setVisible(spell !== null);
    if (spell === null) return;
    const { spell: look, colors, radius } = KEY_PROMPT;
    const waiting = spell.ready < 1;
    corner.at = this.lay(paper, rows, [spell], 'corner', waiting ? look.dimmed : 1);
    const { x, y, width, height } = corner.at;
    for (const { key, label } of rows) box.add([key, label]);
    if (!waiting) return;
    const line = width - 2 * radius;
    const top = y + height - look.gauge - 1;
    paper
      .fillStyle(colors.pill, 1)
      .fillRect(x + radius, top, line, look.gauge)
      .fillStyle(look.ink, 1)
      .fillRect(x + radius, top, Math.round(line * spell.ready), look.gauge);
  }

  private draw(prompt: Prompt | null): void {
    // Hidden, it is only clear: `update` sees to it.
    if (prompt === null) return;
    const { at } = prompt;
    const perWorld = this.screen.worldZoom / this.screen.uiZoom;
    const { y, height } = this.lay(
      this.paper,
      this.rows,
      prompt.items,
      typeof at === 'string' ? at : { x: at.x * perWorld, y: at.y * perWorld },
    );
    this.keys = prompt.items.flatMap(({ action }, i) => {
      const row = this.rows[i];
      // Walking and running are held, not pressed.
      if (row === undefined || !row.key.visible || action === 'move' || action === 'run') return [];
      if (prompt.gesture === true) return [];
      const x = row.key.x - KEY_PROMPT.cap.padX;
      return [{ action, box: { x, y, width: row.label.x + row.label.width - x, height } }];
    });
  }

  /** Writes keys and what they do on a paper, and gives its place; `keys` is how strong the keys show. */
  private lay(
    g: Phaser.GameObjects.Graphics,
    rows: Row[],
    items: readonly PromptItem[],
    at: PromptAnchor,
    keys = 1,
  ): UiRect {
    g.clear();
    const { cap, label, colors, radius, tail } = KEY_PROMPT;
    // A button of the screen that says what it does needs no help (« Menu »).
    const written = items
      .map((item) => ({
        key: controlNameOf(this, this.texts, item.action),
        label: this.texts.t(item.label),
      }))
      .filter((item) => item.key !== item.label);
    rows.forEach(({ key, label }, i) => {
      key.setVisible(i < written.length);
      label.setVisible(i < written.length);
    });
    const layout = keyPrompt(
      this.screen.ui,
      written.map((item) => ({
        key: measureText(item.key, metricsOf(cap.font), cap.size),
        label: measureText(item.label, metricsOf(label.font), label.size),
      })),
      at,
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
      const row = (rows[i] ??= this.addRow());
      g.fillStyle(colors.pill, keys);
      pebble(g, box.cap, cap.radius);
      showText(row.key, item.key);
      row.key.setAlpha(keys);
      row.key.setPosition(
        Math.round(box.cap.x + (box.cap.width - row.key.width) / 2),
        centred(box.cap.y, box.cap.height, row.key),
      );
      showText(row.label, item.label);
      row.label.setPosition(box.labelX, centred(layout.panel.y, layout.panel.height, row.label));
    });
    return layout.panel;
  }

  private drawNote(objective: Objective | null): void {
    const g = this.notePaper.clear();
    const { font, size, maxWidth, lineHeight, why } = OBJECTIVE_NOTE;
    const metrics = metricsOf(font);
    const lines =
      objective === null
        ? []
        : wrapText(this.texts.t(objective.key, objective.params), metrics, size, maxWidth);
    const whyLines =
      objective?.why === undefined
        ? []
        : wrapText(this.texts.t(objective.why), metricsOf(why.font), size, maxWidth);
    for (const line of [...this.noteLines, ...this.whyLines]) line.setVisible(false);
    this.signsTop = signsTop(null);
    if (lines.length === 0) return;
    const write = (
      texts: readonly string[],
      into: Phaser.GameObjects.Text[],
      face: typeof font | typeof why.font,
    ) =>
      texts.map((text, i) => {
        const line = (into[i] ??= washiText(this, face, size, this.screen.uiZoom));
        showText(line, text);
        return line.setVisible(true);
      });
    const asked = write(lines, this.noteLines, font);
    const reasons = write(whyLines, this.whyLines, why.font);
    const widths = (of: readonly Phaser.GameObjects.Text[]) => of.map((line) => line.width);
    // As drawn, not as computed: on a small screen the browser rounds each glyph up.
    const whole = objectiveNote(widths(asked), widths(reasons));
    // No room for the reasons on the smallest views: the player would stand behind them.
    const roomy = clearOfPlayer(whole.panel, this.screen.ui);
    const layout = roomy ? whole : objectiveNote(widths(asked));
    for (const line of reasons) line.setVisible(roomy).setAlpha(why.alpha);
    const shown = roomy ? [...asked, ...reasons] : asked;
    this.signsTop = signsTop(layout.panel);
    drawPaper(g, layout.panel, this.accent(), { innerLine: false });
    shown.forEach((line, i) => {
      line.setPosition(layout.textX, centred(layout.lineYs[i] ?? 0, lineHeight, line));
    });
  }

  private addRow(): Row {
    const { cap, label, colors } = KEY_PROMPT;
    const { uiZoom } = this.screen;
    return {
      key: washiText(this, cap.font, cap.size, uiZoom).setColor(colors.key),
      label: washiText(this, label.font, label.size, uiZoom).setColor(colors.label),
    };
  }
}
