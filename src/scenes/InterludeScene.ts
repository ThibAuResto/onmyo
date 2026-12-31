import Phaser from 'phaser';
import { INTERLUDE, WASHI_COLORS } from '../../data/ui/washi';
import type { TextLine } from '../core/i18n/textLine';
import type { ActionReader } from '../core/input/actions';
import { tapOf } from '../input/installTaps';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { readingMs } from '../core/ui/readingTime';
import { fitUiCamera, layoutOf, onScreenResize } from './screen';
import { cssColor, preloadWashi, washiText } from './washi';

export const INTERLUDE_SCENE = 'Interlude';

/** Emitted by the interlude scene once its last words have faded out. */
export const INTERLUDE_END = 'interlude-end';

/** What shows at once: a text key, or several lines, held longer. */
export type InterludePage = string | readonly TextLine[];

/** What the world passes to `scene.launch(INTERLUDE_SCENE, …)`: pages, shown in order. */
export interface InterludeStart {
  readonly pages: readonly InterludePage[];
}

/**
 * The time skip at the end of a year (docs/story.md, #118): a few words on
 * black, over the world, one after the other. Then it stops.
 */
export class InterludeScene extends Phaser.Scene {
  private pages: readonly InterludePage[] = [];
  private actions!: ActionReader;
  /** The words on screen and their fade, and the next page to show. */
  private words!: Phaser.GameObjects.Text;
  private fade: Phaser.Tweens.Tween | null = null;
  private next = 0;
  /** The game frame the last words were shown on: a confirm that same frame skips nothing. */
  private shownOn = -1;

  constructor() {
    super(INTERLUDE_SCENE);
  }

  init(data: InterludeStart): void {
    this.pages = data.pages;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.next = 0;
    this.fade = null;
    const camera = this.cameras.main;
    const black = this.add.rectangle(0, 0, 1, 1, 0x000000).setOrigin(0, 0);
    const { font, size } = INTERLUDE.text;
    const words = washiText(this, font, size, 1)
      .setColor(cssColor(WASHI_COLORS.paper))
      .setOrigin(0.5)
      .setAlpha(0)
      .setAlign('center');
    onScreenResize(this, (layout) => {
      fitUiCamera(camera, layout);
      black.setSize(layout.ui.width, layout.ui.height);
      // Whole interface pixels: the text stays sharp.
      words
        .setPosition(Math.round(layout.ui.width / 2), Math.round(layout.ui.height / 2))
        .setResolution(layout.uiZoom);
    });
    this.words = words;
    this.showNext();
  }

  override update(): void {
    // Confirm, a finger or a click skips the words on screen: the player is not left waiting on black.
    // Not on the frame a fade just moved on by itself: that line would never show.
    const skips = this.actions.justPressed('confirm') || tapOf(this) !== null;
    if (skips && this.shownOn !== this.game.loop.frame) {
      this.showNext();
    }
  }

  /** Fades the next words in, holds them, then fades them out; after the last, stops. */
  private showNext(): void {
    this.fade?.remove();
    const page = this.pages[this.next];
    if (page === undefined) {
      this.fade = null;
      this.events.emit(INTERLUDE_END);
      this.scene.stop();
      return;
    }
    this.next += 1;
    this.shownOn = this.game.loop.frame;
    const { font, size, margin } = INTERLUDE.text;
    const room = layoutOf(this).ui.width - 2 * margin;
    const lines: readonly TextLine[] = typeof page === 'string' ? [{ key: page }] : page;
    const texts = textsOf(this);
    const said = lines.map(({ key, params }) => texts.t(key, params));
    this.words.setText(
      said.flatMap((text) => wrapText(text, metricsOf(font), size, room)).join('\n'),
    );
    this.fade = this.tweens.add({
      targets: this.words,
      alpha: { from: 0, to: 1 },
      duration: INTERLUDE.fadeMs,
      hold: readingMs(said.join('')),
      yoyo: true,
      onComplete: () => this.showNext(),
    });
  }
}
