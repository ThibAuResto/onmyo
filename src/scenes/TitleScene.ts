import Phaser from 'phaser';
import { TITLE_FILE } from '../../data/ui/titleArt';
import { SHEETS, sheetSize, type SheetKey } from '../../data/characters';
import {
  LOOKS,
  NAME_LETTERS,
  NAME_MAX,
  OUTFITS,
  PLAYER_SHEETS,
  playerSheet,
  type Avatar,
} from '../../data/player';
import { AVATAR_PANEL, avatarStyle, TITLE, isCompact, WASHI_COLORS } from '../../data/ui/washi';
import { wantMusic } from '../audio/music';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { accentOf, type Accent } from '../core/ui/accent';
import {
  DONE,
  isName,
  letterAfter,
  moveOnBoard,
  NAME_ACTIONS,
  typed,
  type BoardCursor,
} from '../core/ui/avatar';
import type { UiRect } from '../core/ui/dialogueBand';
import { AVATAR_ROWS, avatarLayout, nameSize, titleEntries } from '../core/ui/titleLayout';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { autoSaveOf } from '../save/installSave';
import { TITLE_SCENE, WORLD_SCENE } from './keys';
import { showText } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { SETTINGS_SCENE } from './SettingsScene';
import {
  centred,
  cssColor,
  drawChosen,
  drawCursor,
  drawPaper,
  frame,
  preloadWashi,
  washiText,
} from './washi';

/** The first entry goes into the game: the saved one, or a new one. */
const ENTRIES = ['play', 'settings'] as const;
/** The steps of a walk on the spot, by row of the sheet, facing us. */
const STEPS = [0, 1, 2, 3] as const;
const SHEET_COLUMNS = 4;

const TITLE_ART_KEY = 'title-art';

/**
 * The first screen (#220): the shrine under the moon, and the way into the
 * game. A new game starts by naming and dressing the player's character.
 */
export class TitleScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private phase: 'title' | 'avatar' | 'letters' | 'leaving' = 'title';
  private entry = 0;
  private row = 0;
  private board: BoardCursor = { row: 0, col: 0 };
  private avatar!: Avatar;
  private step = 0;

  private sky!: Phaser.GameObjects.Image;
  private paper!: Phaser.GameObjects.Graphics;
  private name!: Phaser.GameObjects.Text;
  private saved!: Phaser.GameObjects.Text;
  private entries: Phaser.GameObjects.Text[] = [];
  private heading!: Phaser.GameObjects.Text;
  private foot!: Phaser.GameObjects.Text;
  private labels: Phaser.GameObjects.Text[] = [];
  private values: Phaser.GameObjects.Text[] = [];
  private written!: Phaser.GameObjects.Text;
  private letters: Phaser.GameObjects.Text[][] = [];
  private figure!: Phaser.GameObjects.Image;

  constructor() {
    super(TITLE_SCENE);
  }

  preload(): void {
    preloadWashi(this);
    if (!this.textures.exists(TITLE_ART_KEY)) this.load.image(TITLE_ART_KEY, TITLE_FILE);
    for (const key of Object.keys(PLAYER_SHEETS) as SheetKey[]) {
      this.load.spritesheet(key, SHEETS[key], {
        frameWidth: sheetSize(key),
        frameHeight: sheetSize(key),
      });
    }
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    wantMusic(this, 'theme');
    const progress = progressOf(this.game);
    this.accent = accentOf(progress.year);
    this.avatar = progress.avatar;
    this.phase = 'title';
    // A slot this game cannot read: the world tells the player at once (#63).
    if (autoSaveOf(this).saves.locked !== null) {
      this.enter();
      return;
    }
    const { row, foot, letter, written, title } = AVATAR_PANEL;
    this.sky = this.add.image(0, 0, TITLE_ART_KEY).setOrigin(0);
    this.paper = this.add.graphics();
    this.name = washiText(this, TITLE.name.font, TITLE.name.size, 1)
      .setColor(cssColor(WASHI_COLORS.paper))
      .setShadow(0, 2, cssColor(WASHI_COLORS.ink), 0, false, true);
    this.saved = washiText(this, TITLE.saved.font, TITLE.saved.size, 1).setColor(
      cssColor(WASHI_COLORS.paper),
    );
    this.entries = ENTRIES.map(() => washiText(this, TITLE.entry.font, TITLE.entry.size, 1));
    this.heading = washiText(this, title.font, title.size, 1);
    this.foot = washiText(this, foot.font, foot.size, 1);
    this.labels = AVATAR_ROWS.map(() => washiText(this, row.label.font, row.label.size, 1));
    this.values = AVATAR_ROWS.map(() => washiText(this, row.label.font, row.label.size, 1));
    this.written = washiText(this, written.font, written.size, 1);
    this.letters = [...NAME_LETTERS.map((line) => [...line]), [...NAME_ACTIONS]].map((line) =>
      line.map(() => washiText(this, letter.font, letter.size, 1)),
    );
    this.figure = this.add
      .image(0, 0, playerSheet(this.avatar), 0)
      .setOrigin(0.5, AVATAR_PANEL.figureMiddle)
      .setScale(AVATAR_PANEL.zoom);
    this.time.addEvent({
      delay: AVATAR_PANEL.stepMs,
      loop: true,
      callback: () => {
        this.step = (this.step + 1) % STEPS.length;
        this.figure.setFrame((STEPS[this.step] ?? 0) * SHEET_COLUMNS);
      },
    });
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of this.allTexts()) text.setResolution(layout.uiZoom);
      this.sky.setDisplaySize(layout.ui.width, layout.ui.height);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
  }

  override update(): void {
    // The settings lie over the title: their keys are theirs, the one that closes them too.
    if (this.phase === 'leaving' || this.scene.isActive(SETTINGS_SCENE)) return;
    const moves = gridMoves(this.actions);
    const confirm = this.actions.justPressed('confirm');
    const cancel = this.actions.justPressed('cancel');
    if (moves.length === 0 && !confirm && !cancel) return;
    for (const move of moves) {
      if (this.phase === 'letters') this.board = moveOnBoard(this.board, move);
      else if (this.phase === 'title') {
        if (move === 'up' || move === 'down') this.entry = (this.entry + 1) % ENTRIES.length;
      } else if (move === 'up' || move === 'down') {
        const count = AVATAR_ROWS.length;
        this.row = (this.row + (move === 'down' ? 1 : -1) + count) % count;
      } else this.dress(move === 'right' ? 1 : -1);
    }
    if (moves.length > 0) playSfx(this, 'menuMove');
    if (confirm) {
      playSfx(this, 'confirm');
      this.confirm();
    } else if (cancel && this.phase !== 'title') {
      playSfx(this, 'cancel');
      this.cancel();
    }
    this.layout();
  }

  private confirm(): void {
    if (this.phase === 'title') {
      if (ENTRIES[this.entry] === 'settings') this.scene.launch(SETTINGS_SCENE);
      else if (this.hasSave()) this.enter();
      else this.phase = 'avatar';
      return;
    }
    if (this.phase === 'letters') {
      this.pressLetter();
      return;
    }
    const row = AVATAR_ROWS[this.row];
    if (row === 'name') {
      this.phase = 'letters';
      this.board = { row: 0, col: 0 };
      this.avatar = { ...this.avatar, name: '' };
    } else if (row === 'begin') {
      progressOf(this.game).avatar = this.avatar;
      // Kept from the first step on, not only from the first door.
      void autoSaveOf(this).save();
      this.enter();
    } else this.dress(1);
  }

  /** Back one step: a letter less, then the panel, then the title. */
  private cancel(): void {
    if (this.phase === 'avatar') this.phase = 'title';
    if (this.phase !== 'letters') return;
    if (this.avatar.name === '') this.closeLetters();
    else this.avatar = { ...this.avatar, name: this.avatar.name.slice(0, -1) };
  }

  private pressLetter(): void {
    const { row, col } = this.board;
    const letter = NAME_LETTERS[row]?.[col];
    if (letter !== undefined) {
      this.avatar = { ...this.avatar, name: typed(this.avatar.name, letter) };
      // Nothing more fits: the cursor waits on « done ».
      if (this.avatar.name.length >= NAME_MAX) this.board = DONE;
    } else if (NAME_ACTIONS[col] === 'done') this.closeLetters();
    else this.avatar = { ...this.avatar, name: this.avatar.name.slice(0, -1) };
  }

  /** Back to the panel, on the next line. An empty name gives back the one before. */
  private closeLetters(): void {
    const name = this.avatar.name.replace(/-$/, '');
    this.avatar = { ...this.avatar, name: isName(name) ? name : progressOf(this.game).avatar.name };
    this.phase = 'avatar';
    this.row = 1;
  }

  /** The next silhouette or outfit, on their lines. */
  private dress(by: number): void {
    const next = <T>(list: readonly T[], value: T): T =>
      list[(list.indexOf(value) + by + list.length) % list.length] ?? value;
    const row = AVATAR_ROWS[this.row];
    if (row === 'look') this.avatar = { ...this.avatar, look: next(LOOKS, this.avatar.look) };
    if (row === 'outfit') {
      this.avatar = { ...this.avatar, outfit: next(OUTFITS, this.avatar.outfit) };
    }
    this.figure.setTexture(playerSheet(this.avatar), 0);
  }

  private hasSave(): boolean {
    return autoSaveOf(this).saves.loaded !== null;
  }

  private enter(): void {
    this.phase = 'leaving';
    this.texts.setPlayer(progressOf(this.game).avatar.name);
    const camera = this.cameras.main;
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(WORLD_SCENE);
    });
    camera.fadeOut(TITLE.fadeMs);
  }

  private allTexts(): Phaser.GameObjects.Text[] {
    return [
      this.name,
      this.saved,
      this.heading,
      this.foot,
      this.written,
      ...this.entries,
      ...this.labels,
      ...this.values,
      ...this.letters.flat(),
    ];
  }

  /** Writes and draws what the phase shows. Only on a change: never once a frame. */
  private layout(): void {
    for (const text of this.allTexts()) text.setVisible(false);
    const inPanel = this.phase === 'avatar' || this.phase === 'letters';
    this.figure.setVisible(inPanel);
    this.paper.clear();
    if (inPanel) this.layoutPanel();
    else this.layoutTitle();
  }

  private layoutTitle(): void {
    const { ui } = this.screen;
    const g = this.paper;
    showText(this.name, this.texts.t('title.name'));
    this.name.setFontSize(TITLE.name.size);
    this.name.setFontSize(nameSize(ui, this.name.width));
    this.write(this.name, this.name.text, {
      x: 0,
      y: Math.round(ui.height * TITLE.name.top),
      width: ui.width,
      height: TITLE.name.height,
    });
    const boxes = titleEntries(ui, ENTRIES.length);
    const [first] = boxes;
    if (this.hasSave() && first !== undefined) {
      const { avatar, year } = progressOf(this.game);
      const line = this.texts.t('title.saved', { name: avatar.name, year });
      this.write(this.saved, line, { ...first, y: first.y - 24, height: 20 });
    }
    ENTRIES.forEach((entry, i) => {
      const box = boxes[i];
      const text = this.entries[i];
      if (box === undefined || text === undefined) return;
      const chosen = i === this.entry;
      drawPaper(g, box, this.accent);
      if (chosen) {
        drawChosen(g, box);
        drawCursor(g, box.x, box.y + box.height / 2, TITLE.cursor, this.accent);
      }
      const play = this.hasSave() ? 'continue' : 'begin';
      this.write(text, this.texts.t(`title.${entry === 'play' ? play : entry}`), box);
    });
  }

  private layoutPanel(): void {
    const at = avatarLayout(this.screen.ui);
    const { headerAlpha, rowAlpha, row, cursor, zoom, foot } = avatarStyle(this.screen.ui);
    const g = this.paper;
    drawPaper(g, at.panel, this.accent, { seal: 'moon' });
    g.fillStyle(WASHI_COLORS.ink, headerAlpha);
    for (const line of [at.headerLine, at.footLine]) {
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    const naming = this.phase === 'letters';
    // Compact, the letters take the character's place.
    const seen = !(naming && isCompact(this.screen.ui));
    this.figure.setVisible(seen).setScale(zoom);
    if (seen) frame(g, at.figure, WASHI_COLORS.ink, rowAlpha);
    this.figure.setPosition(
      at.figure.x + at.figure.width / 2,
      at.figure.y + Math.round(at.figure.height / 2),
    );
    this.write(this.heading, this.texts.t('avatar.title'), at.title, 'left');
    this.write(
      this.foot,
      wrapText(
        this.texts.t(naming ? 'avatar.helpName' : 'avatar.help'),
        metricsOf(foot.font),
        foot.size,
        at.foot.width,
      ).join('\n'),
      at.foot,
      'left',
    );
    const item = (box: UiRect, chosen: boolean): void => {
      if (chosen) {
        drawChosen(g, box);
        drawCursor(g, box.x, box.y + box.height / 2, cursor, this.accent);
      } else frame(g, box, WASHI_COLORS.ink, rowAlpha);
    };
    if (naming) {
      const { name } = this.avatar;
      this.write(this.written, name + '_'.repeat(NAME_MAX - name.length), at.written);
      at.letters.forEach((boxes, i) => {
        boxes.forEach((box, j) => {
          const text = this.letters[i]?.[j];
          if (text === undefined) return;
          item(box, this.board.row === i && this.board.col === j);
          const letter = NAME_LETTERS[i]?.[j];
          const label =
            letter === undefined
              ? this.texts.t(`avatar.${NAME_ACTIONS[j] ?? 'done'}`)
              : letterAfter(name, letter);
          this.write(text, label, box);
        });
      });
      return;
    }
    const values = {
      name: this.avatar.name,
      look: this.texts.t(`avatar.looks.${this.avatar.look}`),
      outfit: this.texts.t(`avatar.outfits.${this.avatar.outfit}`),
      begin: '',
    };
    AVATAR_ROWS.forEach((key, i) => {
      const box = at.rows[i];
      const label = this.labels[i];
      const value = this.values[i];
      if (box === undefined || label === undefined || value === undefined) return;
      const chosen = i === this.row;
      item(box, chosen);
      if (key === 'begin') {
        this.write(label, this.texts.t('avatar.begin'), box);
        return;
      }
      const inner = { ...box, x: box.x + row.padX, width: box.width - row.padX };
      this.write(label, this.texts.t(`avatar.${key}`), inner, 'left');
      const room = { ...box, x: box.x + row.valueX, width: box.width - row.valueX };
      this.write(value, values[key], room);
      if (key === 'name') return;
      g.fillStyle(chosen ? this.accent.color : WASHI_COLORS.stone, 1);
      const middle = box.y + box.height / 2;
      const left = room.x + 4;
      const right = room.x + room.width - 8;
      g.fillTriangle(left + 5, middle - 4, left + 5, middle + 4, left, middle);
      g.fillTriangle(right - 5, middle - 4, right - 5, middle + 4, right, middle);
    });
  }

  /** Shows a text in a box, centred or at its left, on whole interface pixels. */
  private write(
    text: Phaser.GameObjects.Text,
    content: string,
    box: UiRect,
    align: 'left' | 'centre' = 'centre',
  ): void {
    showText(text, content);
    const x = align === 'left' ? box.x : box.x + (box.width - text.width) / 2;
    text.setVisible(true).setPosition(Math.round(x), centred(box.y, box.height, text));
  }
}
