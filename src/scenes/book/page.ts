import type Phaser from 'phaser';
import type { WashiFont } from '../../../data/ui/washi';
import type { Translator } from '../../core/i18n/Translator';
import type { ScreenLayout } from '../../core/scale';
import type { Accent } from '../../core/ui/accent';
import type { UiRect } from '../../core/ui/dialogueBand';
import { showText } from '../pixelText';
import { centred, washiText } from '../washi';

/** What the story asks now: text keys, and the values of the first. */
export interface Asked {
  readonly key: string;
  readonly why?: string;
  readonly params: Readonly<Record<string, string | number>>;
}

/** What the pages of the notebook share (#586). */
export interface BookContext {
  readonly scene: Phaser.Scene;
  readonly texts: Translator;
  readonly accent: Accent;
  readonly asked: Asked | null;
}

/** One page of the open notebook: both sides of the fold, or a sheet when compact. */
export abstract class BookSpread {
  /** Everything it shows: hidden while another page is open. */
  readonly box: Phaser.GameObjects.Container;
  protected readonly paper: Phaser.GameObjects.Graphics;
  private readonly written: Phaser.GameObjects.Text[] = [];

  constructor(protected readonly context: BookContext) {
    this.box = context.scene.add.container();
    this.paper = context.scene.add.graphics();
  }

  /** The titles of the left and the right page. */
  abstract titles(): readonly [string, string];
  /** Writes and draws everything. */
  abstract layout(screen: ScreenLayout): void;
  /** Moves the cursor; false if there was nowhere to go. */
  abstract move(by: 1 | -1): boolean;
  /** The pointer's turn: true if the cursor moved. */
  abstract point(screen: ScreenLayout): boolean;
  /** One frame, while it is open. */
  tick?(time: number): void;

  /** Texts are drawn in device pixels. */
  sharpen(resolution: number): void {
    for (const text of this.written) text.setResolution(resolution);
  }

  protected text(font: WashiFont, size: number): Phaser.GameObjects.Text {
    const text = washiText(this.context.scene, font, size, 1);
    this.written.push(text);
    this.box.add(text);
    return text;
  }

  /** A text at the left of its box, centred down it. */
  protected put(text: Phaser.GameObjects.Text, box: UiRect, words: string, size?: number): void {
    if (size !== undefined) text.setFontSize(size);
    showText(text, words);
    text.setPosition(box.x, centred(box.y, box.height, text));
  }
}
