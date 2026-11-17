import Phaser from 'phaser';
import { DIALOGUES, type DialogueDef, type DialogueId } from '../../data/dialogues';
import { Dialogue } from '../core/dialogue/Dialogue';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { BOX, boxAt, LINE_SPACING, preloadPixelUi, TEXT_STYLE } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';

export const DIALOGUE_SCENE = 'Dialogue';

/** What a scene passes to `scene.launch(DIALOGUE_SCENE, …)`. */
export interface DialogueStart {
  readonly id: DialogueId;
}

/** Typing speed of a line, in characters per second. */
const CHARS_PER_SECOND = 30;

/** Space between the box edge and the text, in interface pixels. */
const PAD = 8;

/**
 * The dialogue box, drawn over the world: the speaker's name, then each line
 * typed out. `confirm` shows the whole line, then the next one, then closes.
 * Texts are looked up by key on every language switch, mid-line included.
 */
export class DialogueScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private def!: DialogueDef;
  private dialogue!: Dialogue;
  private speaker!: Phaser.GameObjects.Text;
  private body!: Phaser.GameObjects.Text;
  /** The current line in the current language, wrapped to the box once and for all. */
  private line = '';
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
    preloadPixelUi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.dialogue = new Dialogue(this.def.lines, CHARS_PER_SECOND);

    // Interface pixels, in a box that follows the bottom of the screen.
    const panel = this.add.container();
    this.speaker = this.add.text(PAD, PAD - 2, '', TEXT_STYLE);
    // Right under the speaker's descenders, so 4 lines fit the box.
    this.body = this.add
      .text(PAD, PAD + 8, '', { ...TEXT_STYLE, wordWrap: { width: BOX.width - 2 * PAD } })
      .setLineSpacing(LINE_SPACING);
    panel.add([this.add.image(0, 0, BOX.key).setOrigin(0), this.speaker, this.body]);
    onScreenResize(this, (layout) => {
      fitUiCamera(this.cameras.main, layout);
      const { left, top } = boxAt(layout.ui);
      panel.setPosition(left, top);
    });

    const unsubscribe = this.texts.onChange(() => this.layout());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);
    this.layout();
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
    this.dialogue.update(delta / 1000, this.line.length);
    this.showTyped();
  }

  /** Looks the name and line up in the current language, and wraps the line. */
  private layout(): void {
    const key = this.dialogue.lineKey;
    if (key === null) return;
    this.speaker.setText(this.texts.t(this.def.speaker));
    // Wrapping the whole line first keeps each word on its line while it types.
    this.line = this.body.getWrappedText(this.texts.t(key)).join('\n');
    this.showTyped();
  }

  private showTyped(): void {
    const shown = this.line.slice(0, this.dialogue.visibleChars(this.line.length));
    if (shown !== this.body.text) this.body.setText(shown);
  }
}
