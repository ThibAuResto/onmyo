import Phaser from 'phaser';
import { PERSON_CYCLES } from '../../data/gait';
import {
  DEFAULT_AVATAR,
  LOOKS,
  NAME_LETTERS,
  NAME_MAX,
  OUTFITS,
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
import { titleGames, type TitleGames } from '../core/save/titleGames';
import { SLOTS, type Slot, type SlotView } from '../core/save/Saves';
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
import { reloadIntoGame, takeResume } from '../save/resume';
import { MISSION_HEARD, TITLE_SCENE, WORLD_SCENE } from './keys';
import { showText } from './pixelText';
import { titleFiles, TITLE_ART } from '../story/files';
import { loadFiles } from './loadFiles';
import { frameAt, SHEET_COLUMN } from './sheets';
import { fitUiCamera, onScreenResize } from './screen';
import { SETTINGS_SCENE } from './SettingsScene';
import {
  centred,
  cssColor,
  drawChosen,
  drawCursor,
  drawPaper,
  drawSeal,
  frame,
  preloadWashi,
  washiText,
} from './washi';
import { stepAt } from '../core/ui/tap';
import { pointingOf } from '../input/pointing';
import { aimOn, closingSeal, crossBox, crossed, tapAt } from './taps';

/** `continue` only shows once there is a game (#271). */
type Entry = 'continue' | 'begin' | 'settings';
/** The most boxes shown at once: the entries, or the 3 slots. */
const BOXES = 3;
/** The steps of a walk on the spot, by row of the sheet, facing us. */
const STEPS = PERSON_CYCLES.walk.rows;

/**
 * The first screen (#220): the shrine under the moon, and the way into the
 * game: the last one played, or a new one in an empty slot. With the 3 slots
 * taken, it asks which game to write over, and only does so once the new
 * character, named and dressed, sets off (#271).
 */
export class TitleScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private phase: 'title' | 'slots' | 'avatar' | 'letters' | 'leaving' = 'title';
  private entry = 0;
  private slots: SlotView[] = [];
  private games: TitleGames = { resume: null, free: null };
  /** Where the new game goes. */
  private target: Slot = 1;
  /** What went wrong, over the entries. */
  private failed = false;
  /** While the slots are read or written: input is ignored. */
  private busy = false;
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
    loadFiles(this, titleFiles(progressOf(this.game)));
  }

  create(): void {
    this.registry.remove(MISSION_HEARD);
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    wantMusic(this, 'theme');
    const progress = progressOf(this.game);
    this.accent = accentOf(progress.year);
    this.avatar = DEFAULT_AVATAR;
    this.phase = 'title';
    this.entry = 0;
    this.failed = false;
    this.slots = [];
    // A slot this game cannot read: the world tells the player at once (#63).
    // Or the player already chose, just before the page reloaded.
    const chosen = takeResume();
    const { saves } = autoSaveOf(this);
    if (saves.locked !== null || (chosen && saves.loaded !== null)) {
      this.enter();
      return;
    }
    const { row, foot, letter, written, title } = AVATAR_PANEL;
    this.sky = this.add.image(0, 0, TITLE_ART).setOrigin(0);
    this.paper = this.add.graphics();
    this.name = washiText(this, TITLE.name.font, TITLE.name.size, 1)
      .setColor(cssColor(WASHI_COLORS.paper))
      .setShadow(0, 2, cssColor(WASHI_COLORS.ink), 0, false, true);
    this.saved = washiText(this, TITLE.saved.font, TITLE.saved.size, 1).setColor(
      cssColor(WASHI_COLORS.paper),
    );
    this.entries = Array.from({ length: BOXES }, () =>
      washiText(this, TITLE.entry.font, TITLE.entry.size, 1),
    );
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
        this.figure.setFrame(frameAt(SHEET_COLUMN.down, STEPS[this.step] ?? 0));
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
    void this.readSlots();
  }

  /** What the slots hold decides the entries: input waits for it. */
  private async readSlots(): Promise<void> {
    const { saves } = autoSaveOf(this);
    this.busy = true;
    try {
      this.slots = await saves.slots();
    } catch (error) {
      console.error('Slots not read:', error);
      // The game loaded at boot can still be played; the others count as taken, not as empty.
      this.slots = SLOTS.map((slot) =>
        slot === saves.slot
          ? { slot, save: saves.loaded, fault: null }
          : { slot, save: null, fault: 'damaged' },
      );
    }
    // Read after the title was left: nothing to show any more.
    if (!this.scene.isActive()) return;
    this.games = titleGames(this.slots, saves.slot);
    this.busy = false;
    this.layout();
  }

  private menu(): readonly Entry[] {
    return this.games.resume === null ? ['begin', 'settings'] : ['continue', 'begin', 'settings'];
  }

  override update(): void {
    // The settings lie over the title: their keys are theirs, the one that closes them too.
    if (this.phase === 'leaving' || this.busy || this.scene.isActive(SETTINGS_SCENE)) return;
    const moves = gridMoves(this.actions);
    const tap = this.tapped();
    const confirm = this.actions.justPressed('confirm') || tap === 'takes';
    const crossed = this.goesBack();
    const cancel = this.actions.justPressed('cancel') || crossed;
    if (moves.length === 0 && !confirm && !cancel && tap === null) return;
    for (const move of moves) {
      if (this.phase === 'letters') this.board = moveOnBoard(this.board, move);
      else if (this.phase === 'title' || this.phase === 'slots') {
        const count = this.phase === 'title' ? this.menu().length : SLOTS.length;
        const by = move === 'down' ? 1 : move === 'up' ? -1 : 0;
        this.entry = (this.entry + by + count) % count;
      } else if (move === 'up' || move === 'down') {
        const count = AVATAR_ROWS.length;
        this.row = (this.row + (move === 'down' ? 1 : -1) + count) % count;
      } else this.dress(move === 'right' ? 1 : -1);
    }
    if (moves.length > 0 || tap === 'moves') playSfx(this, 'menuMove');
    if (confirm) {
      playSfx(this, 'confirm');
      this.confirm();
    } else if (cancel && this.phase !== 'title') {
      playSfx(this, 'cancel');
      if (crossed && this.phase === 'letters') this.closeLetters();
      else this.cancel();
    }
    this.layout();
  }

  /** Where the cross is (#534): on the panel, or in the corner of the screen. */
  private crossOn(): UiRect | null {
    const { ui } = this.screen;
    if (this.phase === 'slots') return { x: 0, y: 0, ...ui };
    return this.phase === 'title' ? null : avatarLayout(ui).panel;
  }

  private goesBack(): boolean {
    const on = this.crossOn();
    return on !== null && crossed(this, this.screen, on);
  }

  /**
   * A finger or a click on an item (#486): takes it, or steps a value by its side.
   * The mouse over it puts the cursor there (#534). Null: nothing changes.
   */
  private tapped(): 'takes' | 'moves' | null {
    const { ui } = this.screen;
    if (this.phase === 'title' || this.phase === 'slots') {
      const choosing = this.phase === 'slots';
      const count = choosing ? this.slots.length : this.menu().length;
      const aim = aimOn(this, this.screen, titleEntries(ui, count, choosing));
      if (aim === null) return null;
      const moved = aim.at !== this.entry;
      this.entry = aim.at;
      return aim.takes ? 'takes' : moved ? 'moves' : null;
    }
    const at = avatarLayout(ui);
    if (this.phase === 'letters') {
      const cells = at.letters.flatMap((boxes, row) =>
        boxes.map((box, col) => ({ box, row, col })),
      );
      const aim = aimOn(
        this,
        this.screen,
        cells.map(({ box }) => box),
      );
      const cell = aim === null ? undefined : cells[aim.at];
      if (aim === null || cell === undefined) return null;
      const { row, col } = cell;
      const moved = row !== this.board.row || col !== this.board.col;
      this.board = { row, col };
      return aim.takes ? 'takes' : moved ? 'moves' : null;
    }
    const aim = aimOn(this, this.screen, at.rows);
    if (aim === null) return null;
    const moved = aim.at !== this.row;
    this.row = aim.at;
    if (!aim.takes) return moved ? 'moves' : null;
    const box = at.rows[aim.at];
    const point = tapAt(this, this.screen);
    if (box === undefined || point === null) return null;
    const key = AVATAR_ROWS[aim.at];
    if (key === 'name' || key === 'begin') return 'takes';
    const { valueX } = avatarStyle(ui).row;
    const value = { ...box, x: box.x + valueX, width: box.width - valueX };
    if (point.x >= value.x) this.dress(stepAt(value, point));
    return 'moves';
  }

  private confirm(): void {
    if (this.phase === 'title') {
      this.failed = false;
      const entry = this.menu()[this.entry];
      const { resume, free } = this.games;
      if (entry === 'settings') this.scene.launch(SETTINGS_SCENE);
      else if (entry === 'continue' && resume !== null) this.resume(resume.slot);
      else if (free === null) {
        this.phase = 'slots';
        this.entry = 0;
      } else this.dressFor(free);
      return;
    }
    if (this.phase === 'slots') {
      this.dressFor(SLOTS[this.entry] ?? 1);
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
      this.begin();
    } else this.dress(1);
  }

  /** A new game for `slot`: nothing is written until the character sets off. */
  private dressFor(slot: Slot): void {
    this.target = slot;
    this.avatar = DEFAULT_AVATAR;
    this.figure.setTexture(playerSheet(this.avatar), 0);
    this.row = 0;
    this.phase = 'avatar';
  }

  /** The game this page loaded goes on at once; another one needs a fresh page. */
  private resume(slot: Slot): void {
    const { saves } = autoSaveOf(this);
    if (slot === saves.slot) this.enter();
    else this.leaveFor(() => saves.choose(slot));
  }

  private begin(): void {
    const auto = autoSaveOf(this);
    if (this.target === auto.saves.slot && auto.saves.loaded === null) {
      // This page is on that empty slot, with nothing played yet.
      progressOf(this.game).avatar = this.avatar;
      // Kept from the first step on, not only from the first door.
      void auto.save();
      this.enter();
    } else this.leaveFor(() => auto.startNew(this.target, this.avatar));
  }

  /** Writes what the next page plays, then loads it; back to the title if that fails. */
  private leaveFor(write: () => Promise<void>): void {
    this.busy = true;
    write().then(reloadIntoGame, (error: unknown) => {
      console.error('Game not started:', error);
      this.failed = true;
      this.phase = 'title';
      this.entry = 0;
      void this.readSlots();
    });
  }

  /** Back one step: a letter less, then the panel, then the slots if they were asked, then the title. */
  private cancel(): void {
    if (this.phase === 'slots' || (this.phase === 'avatar' && this.games.free !== null)) {
      this.phase = 'title';
      this.entry = this.menu().indexOf('begin');
    } else if (this.phase === 'avatar') {
      this.phase = 'slots';
      this.entry = SLOTS.indexOf(this.target);
    }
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
    this.avatar = { ...this.avatar, name: isName(name) ? name : DEFAULT_AVATAR.name };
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
    const choosing = this.phase === 'slots';
    const labels = choosing
      ? this.slots.map((view) => this.slotLabel(view))
      : this.menu().map((entry) => this.texts.t(`title.${entry}`));
    const boxes = titleEntries(ui, labels.length, choosing);
    const [first] = boxes;
    if (choosing && pointingOf(this) !== 'keys') {
      drawSeal(g, crossBox({ x: 0, y: 0, ...ui }), this.accent, 'cross');
    }
    const line = this.headline();
    if (line !== null && first !== undefined) {
      const { height, gap, padX, alpha } = TITLE.saved;
      const strip = { x: 0, width: ui.width, y: first.y - gap - height, height };
      this.write(this.saved, line, strip);
      // The lit windows may lie right behind it.
      const width = Math.ceil(this.saved.width) + 2 * padX;
      g.fillStyle(WASHI_COLORS.ink, alpha);
      g.fillRect(Math.round((ui.width - width) / 2), strip.y, width, height);
    }
    labels.forEach((label, i) => {
      const box = boxes[i];
      const text = this.entries[i];
      if (box === undefined || text === undefined) return;
      drawPaper(g, box, this.accent);
      if (i === this.entry) {
        drawChosen(g, box);
        drawCursor(g, box.x, box.y + box.height / 2, TITLE.cursor, this.accent);
      }
      this.write(text, label, box);
    });
  }

  /** The line over the entries: the question, what went wrong, or whose game « Continue » takes up. */
  private headline(): string | null {
    if (this.phase === 'slots') return this.texts.t('title.overwrite');
    if (this.failed) return this.texts.t('title.failed');
    const save = this.games.resume?.save;
    if (save === null || save === undefined) return null;
    return this.texts.t('title.saved', { name: save.avatar.name, year: save.year });
  }

  private slotLabel({ slot, save, fault }: SlotView): string {
    const game =
      save !== null
        ? this.texts.t('title.saved', { name: save.avatar.name, year: save.year })
        : this.texts.t(fault === 'newer' ? 'save.newer' : 'save.damaged');
    return this.texts.t('title.slot', { n: slot, game });
  }

  private layoutPanel(): void {
    const at = avatarLayout(this.screen.ui);
    const { headerAlpha, rowAlpha, row, cursor, zoom, foot } = avatarStyle(this.screen.ui);
    const g = this.paper;
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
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
        this.texts.t(`avatar.${naming ? 'helpName' : 'help'}.${pointingOf(this)}`),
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
