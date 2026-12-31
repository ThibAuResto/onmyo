import Phaser from 'phaser';
import { FRAGMENTS, FRAGMENTS_TABLE as T, type FragmentId } from '../../data/fragments';
import { WASHI_COLORS } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import { fragmentsLayout, wholeStyle } from '../core/ui/fragmentsTable';
import { Assembly } from '../core/world/assembly';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { FRAGMENT_ART } from './fragmentArt';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { centred, cssColor, drawPaper, drawSeal, frame, preloadWashi, washiText } from './washi';
import { pointingOf } from '../input/pointing';
import { aimOn, crossBox, crossed, tapOn } from './taps';

export const FRAGMENTS_SCENE = 'Fragments';

/** What the player does with the table: lays a fragment, true or false, or leaves it for now. */
export type Laid = 'true' | 'false' | 'later';

/**
 * The five fragments on Yuki's table (docs/year-5.md, step 6): the sentence
 * under her pen, and the ones left to lay. An act leads it (acts/fragments.ts).
 */
export class FragmentsScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private assembly!: Assembly;
  private paper!: Phaser.GameObjects.Graphics;
  private page!: Phaser.GameObjects.Text;
  private name!: Phaser.GameObjects.Text;
  private how!: Phaser.GameObjects.Text;
  private whole: Phaser.GameObjects.Text[] = [];
  /** The last line written, until the next is asked for. */
  private written: FragmentId | null = null;
  /** The one just laid, while the player says what it proves. */
  private proving: FragmentId | null = null;
  private laying: ((laid: Laid) => void) | null = null;
  private reading: (() => void) | null = null;

  constructor() {
    super(FRAGMENTS_SCENE);
  }

  init(): void {
    this.assembly = new Assembly(FRAGMENTS.hand, FRAGMENTS.truth);
    this.written = null;
    this.proving = null;
    this.laying = null;
    this.reading = null;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    this.paper = this.add.graphics();
    this.page = washiText(this, T.text.font, T.text.size, 1).setAlign('center');
    const light = cssColor(WASHI_COLORS.paper);
    this.name = washiText(this, T.name.font, T.name.size, 1).setColor(light);
    this.how = washiText(this, T.text.font, T.text.size, 1).setColor(light);
    this.whole = FRAGMENTS.truth.map(() => washiText(this, T.text.font, T.text.size, 1));
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of [this.page, this.name, this.how, ...this.whole]) {
        text.setResolution(layout.uiZoom);
      }
      this.draw();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.draw()),
    );
  }

  /** The line looked for, or null once all are down. */
  get line() {
    return this.assembly.line;
  }

  /** Asks for the next line: resolves on what the player lays. */
  lay(): Promise<Laid> {
    this.written = null;
    return new Promise((done) => {
      this.laying = done;
      this.draw();
    });
  }

  /** Yuki writes down the line of the one just laid. */
  write(fragment: FragmentId): void {
    this.written = fragment;
    this.proving = null;
    playSfx(this, 'page');
    this.draw();
  }

  /** The whole sentence, until the player has read it. */
  read(): Promise<void> {
    return new Promise((done) => {
      this.reading = done;
      playSfx(this, 'page');
      this.draw();
    });
  }

  override update(): void {
    if (this.reading !== null) {
      const { ui } = this.screen;
      const tapped = tapOn(this, this.screen, [{ x: 0, y: 0, ...ui }]) !== null;
      if (!this.actions.justPressed('confirm') && !tapped) return;
      const done = this.reading;
      this.reading = null;
      playSfx(this, 'confirm');
      done();
      return;
    }
    const { laying } = this;
    if (laying === null) return;
    const moves = gridMoves(this.actions);
    for (const move of moves) this.assembly.move(move === 'right' || move === 'down' ? 1 : -1);
    if (moves.length > 0) {
      playSfx(this, 'menuMove');
      this.draw();
    }
    // A finger shows a fragment first (#486): on the one already up, it lays it.
    const { hand, cursor } = this.assembly;
    // The mouse over it is enough to show it (#534).
    const aim = aimOn(this, this.screen, fragmentsLayout(this.screen.ui).hand(hand.length));
    if (aim !== null && aim.at !== cursor) {
      this.assembly.move(aim.at - cursor);
      playSfx(this, 'menuMove');
      this.draw();
      return;
    }
    const under = hand[cursor] ?? null;
    const laid =
      this.actions.justPressed('cancel') ||
      crossed(this, this.screen, { x: 0, y: 0, ...this.screen.ui })
        ? 'later'
        : this.actions.justPressed('confirm') || aim?.takes === true
          ? this.assembly.lay()
            ? 'true'
            : 'false'
          : null;
    if (laid === null) return;
    this.laying = null;
    if (laid === 'true') this.proving = under;
    playSfx(this, laid === 'true' ? 'confirm' : 'cancel');
    this.draw();
    laying(laid);
  }

  /** Only on a change: never once a frame. */
  private draw(): void {
    const { ui } = this.screen;
    const g = this.paper.clear();
    g.fillStyle(WASHI_COLORS.ink, T.veil).fillRect(0, 0, ui.width, ui.height);
    const whole = this.reading !== null;
    for (const text of [this.page, this.name, this.how]) text.setVisible(!whole);
    for (const text of this.whole) text.setVisible(whole);
    if (whole) this.drawWhole(g);
    else this.drawTable(g);
  }

  private drawTable(g: Phaser.GameObjects.Graphics): void {
    const at = fragmentsLayout(this.screen.ui);
    const { placed, hand, cursor, line } = this.assembly;
    at.slots.forEach((slot, i) => {
      const down = i < placed ? FRAGMENTS.truth[i] : undefined;
      if (down === undefined) {
        g.fillStyle(WASHI_COLORS.ink, 1).fillRect(slot.x, slot.y, slot.width, slot.height);
        frame(g, slot, WASHI_COLORS.paper, i === placed ? 1 : T.emptyAlpha);
        return;
      }
      FRAGMENT_ART[down.fragment](g, slot, at.k);
    });

    drawPaper(g, at.page, this.accent);
    const says =
      this.written !== null
        ? `fragments.${this.written}.line`
        : this.proving !== null
          ? `fragments.${this.proving}.name`
          : line === null
            ? null
            : `fragments.${line.fragment}.ask`;
    const width = at.page.width - 2 * T.page.padX;
    const lines = says === null ? [] : this.wrap(says, width);
    showText(this.page, lines.join('\n'));
    this.page.setPosition(
      Math.round((this.screen.ui.width - this.page.width) / 2),
      centred(at.page.y, at.page.height, this.page),
    );

    const choosing = this.laying !== null;
    if (choosing && pointingOf(this) !== 'keys') {
      drawSeal(g, crossBox({ x: 0, y: 0, ...this.screen.ui }), this.accent, 'cross');
    }
    at.hand(hand.length).forEach((place, i) => {
      const fragment = hand[i];
      if (fragment === undefined) return;
      const up = choosing && i === cursor;
      const y = place.y - (up ? T.lift : 0);
      if (up) {
        g.fillStyle(this.accent.color, 1);
        g.fillRect(place.x - 3, y - 3, place.width + 6, place.height + 6);
      }
      FRAGMENT_ART[fragment](g, { ...place, y }, at.k);
    });
    const under = hand[cursor];
    const shown = choosing && under !== undefined;
    showText(this.name, shown ? this.texts.t(`fragments.${under}.name`) : '');
    showText(this.how, shown ? this.texts.t(`fragments.how.${pointingOf(this)}`) : '');
    for (const [text, box] of [
      [this.name, at.name],
      [this.how, at.how],
    ] as const) {
      text.setPosition(
        Math.round((this.screen.ui.width - text.width) / 2),
        centred(box.y, box.height, text),
      );
    }
  }

  /** The five lines, on one sheet. */
  private drawWhole(g: Phaser.GameObjects.Graphics): void {
    const { ui } = this.screen;
    const { size, lineHeight, padX, padY, gap, maxWidth } = wholeStyle(ui);
    const width = Math.min(maxWidth, ui.width - 12);
    const blocks = FRAGMENTS.truth.map(({ fragment }) =>
      this.wrap(`fragments.${fragment}.line`, width - 2 * padX, size),
    );
    blocks.forEach((lines, i) => {
      const text = this.whole[i];
      if (text === undefined) return;
      text.setFontSize(size).setLineSpacing(0);
      showText(text, lines.join('\n'));
    });
    const height = blocks.flat().length * lineHeight + gap * (blocks.length - 1) + 2 * padY;
    const sheet = {
      x: Math.round((ui.width - width) / 2),
      y: Math.max(2, Math.round((ui.height - height) / 2)),
      width,
      height,
    };
    drawPaper(g, sheet, this.accent);
    let y = sheet.y + padY;
    blocks.forEach((lines, i) => {
      const text = this.whole[i];
      text?.setLineSpacing(lineHeight - text.height / lines.length);
      const height = lines.length * lineHeight;
      if (text !== undefined) text.setPosition(sheet.x + padX, centred(y, height, text));
      y += height + gap;
    });
  }

  private wrap(key: string, width: number, size: number = T.text.size): string[] {
    return wrapText(this.texts.t(key), metricsOf(T.text.font), size, width);
  }
}
