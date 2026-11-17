import Phaser from 'phaser';
import { DIALOGUES, type DialogueDef, type DialogueId } from '../../data/dialogues';
import { Dialogue } from '../core/dialogue/Dialogue';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';

export const DIALOGUE_SCENE = 'Dialogue';

/** What a scene passes to `scene.launch(DIALOGUE_SCENE, …)`. */
export interface DialogueStart {
  readonly id: DialogueId;
}

/** Typing speed of a line, in characters per second. */
const CHARS_PER_SECOND = 30;

const BOX = { key: 'dialog-box', url: 'assets/ninja/dialog-box.png', width: 316, height: 60 };
const FONT = { key: 'normal-font', url: 'assets/ninja/normal-font.ttf' };
/** Space between the box edge and the text, in game pixels. */
const PAD = 8;
const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: FONT.key,
  // The font is drawn on a 9 px grid: any other size blurs or breaks its pixels.
  fontSize: '9px',
  color: '#3e2731',
};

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
    if (!this.textures.exists(BOX.key)) {
      this.load.image(BOX.key, BOX.url);
      this.load.font(FONT.key, FONT.url, 'truetype');
    }
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.dialogue = new Dialogue(this.def.lines, CHARS_PER_SECOND);

    // Game size, not screen size: zoom is applied on top.
    const { width, height } = this.scale.gameSize;
    const left = Math.round((width - BOX.width) / 2);
    const top = height - BOX.height - 2;
    this.add.image(left, top, BOX.key).setOrigin(0);
    this.speaker = this.add.text(left + PAD, top + PAD - 2, '', TEXT_STYLE);
    this.body = this.add.text(left + PAD, top + PAD + 10, '', {
      ...TEXT_STYLE,
      wordWrap: { width: BOX.width - 2 * PAD },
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
    this.speaker.setText(widenSpaces(this.texts.t(this.def.speaker)));
    // Wrapping the whole line first keeps each word on its line while it types.
    // Wrap with wide spaces (as drawn), but type with single ones (even pace).
    const wrapped = this.body.getWrappedText(widenSpaces(this.texts.t(key))).join('\n');
    this.line = wrapped.replaceAll(WIDE_SPACE, ' ');
    this.showTyped();
  }

  private showTyped(): void {
    const shown = widenSpaces(this.line.slice(0, this.dialogue.visibleChars(this.line.length)));
    if (shown !== this.body.text) this.body.setText(shown);
  }
}

/** The font's space is 1 px wide, too thin to read words apart: draw three. */
const WIDE_SPACE = '   ';

function widenSpaces(text: string): string {
  return text.replaceAll(' ', WIDE_SPACE);
}
