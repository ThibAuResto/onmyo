import Phaser from 'phaser';
import { INTERLUDE, WASHI_COLORS } from '../../data/ui/washi';
import type { ActionReader } from '../core/input/actions';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { fitUiCamera, layoutOf, onScreenResize } from './screen';
import { cssColor, preloadWashi, washiText } from './washi';

export const INTERLUDE_SCENE = 'Interlude';

/** Emitted by the interlude scene once its last words have faded out. */
export const INTERLUDE_END = 'interlude-end';

/** What the world passes to `scene.launch(INTERLUDE_SCENE, …)`: text keys, shown in order. */
export interface InterludeStart {
  readonly lines: readonly string[];
}

/**
 * The time skip at the end of a year (docs/story.md, #118): a few words on
 * black, over the world, one after the other. Then it stops.
 */
export class InterludeScene extends Phaser.Scene {
  private lines: readonly string[] = [];
  private actions!: ActionReader;
  /** The words on screen and their fade, and the next line to show. */
  private words!: Phaser.GameObjects.Text;
  private fade: Phaser.Tweens.Tween | null = null;
  private next = 0;
  /** The game frame the last words were shown on: a confirm that same frame skips nothing. */
  private shownOn = -1;

  constructor() {
    super(INTERLUDE_SCENE);
  }

  init(data: InterludeStart): void {
    this.lines = data.lines;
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
    // Confirm skips the words on screen: the player is not left waiting on black.
    // Not on the frame a fade just moved on by itself: that line would never show.
    if (this.actions.justPressed('confirm') && this.shownOn !== this.game.loop.frame) {
      this.showNext();
    }
  }

  /** Fades the next words in, holds them, then fades them out; after the last, stops. */
  private showNext(): void {
    this.fade?.remove();
    const key = this.lines[this.next];
    if (key === undefined) {
      this.fade = null;
      this.events.emit(INTERLUDE_END);
      this.scene.stop();
      return;
    }
    this.next += 1;
    this.shownOn = this.game.loop.frame;
    const { font, size, margin } = INTERLUDE.text;
    const room = layoutOf(this).ui.width - 2 * margin;
    this.words.setText(wrapText(textsOf(this).t(key), metricsOf(font), size, room).join('\n'));
    this.fade = this.tweens.add({
      targets: this.words,
      alpha: { from: 0, to: 1 },
      duration: INTERLUDE.fadeMs,
      hold: INTERLUDE.holdMs,
      yoyo: true,
      onComplete: () => this.showNext(),
    });
  }
}
