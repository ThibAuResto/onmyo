import Phaser from 'phaser';
import { HOUSES } from '../../data/houses';
import { DEFAULT_AVATAR, playerSheet } from '../../data/player';
import { NOTEBOOK } from '../../data/ui/notebookArt';
import { NOTEBOOKS, notebooksStyle, SAVE_PANEL, WASHI_COLORS } from '../../data/ui/washi';
import { idleRow } from '../../data/gait';
import { playSfx } from '../audio/playSfx';
import type { Translator } from '../core/i18n/Translator';
import type { ActionReader } from '../core/input/actions';
import { gridMoves } from '../core/menu/gridMoves';
import type { ScreenLayout } from '../core/scale';
import { SaveError, toFileText } from '../core/save/saveFormat';
import { SLOTS, type Slot, type SlotView } from '../core/save/Saves';
import { accentOf, type Accent } from '../core/ui/accent';
import { avatarOf } from '../core/ui/avatar';
import {
  barButtons,
  coverOf,
  notebookActions,
  notebooksLayout,
  type NotebookAction,
  type NotebooksLayout,
} from '../core/ui/notebooks';
import { shrunkSize } from '../core/ui/titleLayout';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { downloadText, pickTextFile } from '../save/fileTransfer';
import { gameSaveFromFile, type GameSave } from '../save/gameSave';
import { autoSaveOf, type AutoSave } from '../save/installSave';
import { DESK_ART, notebookKey } from '../story/files';
import { showText, tint } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { frameAt, SHEET_COLUMN } from './sheets';
import { aimOn } from './taps';
import {
  centred,
  cssColor,
  drawChosen,
  drawCursor,
  drawPaper,
  frame,
  INK,
  preloadWashi,
  washiText,
} from './washi';

export const NOTEBOOKS_SCENE = 'Notebooks';

const PAPER = cssColor(WASHI_COLORS.paper);
const DAMAGED = cssColor(WASHI_COLORS.damaged);
/** The most the bar ever offers. */
const MOST_ACTIONS = 5;

/** How the player leaves the notebooks: into a game, a new one, or back to the title. */
export type NotebooksEnd =
  | { readonly kind: 'play'; readonly slot: Slot }
  | { readonly kind: 'begin'; readonly slot: Slot }
  | { readonly kind: 'back' };

export interface NotebooksCall {
  readonly slots: readonly SlotView<GameSave>[];
  /** The one the cursor starts on. */
  readonly on: Slot;
  /** A new game was asked for, and no notebook is free. */
  readonly full: boolean;
  readonly done: (end: NotebooksEnd) => void;
}

/** A notebook just emptied, which can still be put back (#246). */
interface Erased {
  readonly slot: Slot;
  readonly undo: () => Promise<void>;
  readonly held: SlotView<GameSave>;
  leftMs: number;
}

const secondsLeft = ({ leftMs }: Erased): number => Math.max(1, Math.ceil(leftMs / 1000));

/**
 * « My notebooks » (#582, GAME_DESIGN.md §10.5): a notebook per slot on a
 * table, and what can be done with the chosen one: go on, export it, empty it
 * with a few seconds to undo that, put a file in its place. Opened from the title.
 */
export class NotebooksScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private auto!: AutoSave;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private call!: NotebooksCall;
  private slots: SlotView<GameSave>[] = [];
  private chosen = 0;
  /** Where the cursor is: on the books, or on an action of the bar. */
  private action: number | null = null;
  private status: string | null = null;
  /** « Import » asked its question: the next confirm acts. */
  private asked = false;
  /** While a write or a file picker is pending: input is ignored. */
  private busy = false;
  private erased: Erased | null = null;

  private desk!: Phaser.GameObjects.Image;
  private shade!: Phaser.GameObjects.Graphics;
  private books: Phaser.GameObjects.Image[] = [];
  private busts: Phaser.GameObjects.Image[] = [];
  private lines: Phaser.GameObjects.Text[][] = [];
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private labels: Phaser.GameObjects.Text[] = [];
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super(NOTEBOOKS_SCENE);
  }

  init(call: NotebooksCall): void {
    this.call = call;
    this.slots = [...call.slots];
    this.chosen = Math.max(0, SLOTS.indexOf(call.on));
    this.action = null;
    this.status = call.full ? 'notebooks.full' : null;
    this.asked = false;
    this.busy = false;
    this.erased = null;
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.auto = autoSaveOf(this);
    this.accent = accentOf(1);
    const { title, name, line, house, message, bar } = NOTEBOOKS;
    this.desk = this.add.image(0, 0, DESK_ART).setOrigin(0);
    this.shade = this.add.graphics();
    this.books = SLOTS.map(() => this.add.image(0, 0, notebookKey('blank')).setOrigin(0));
    this.busts = SLOTS.map(() => this.add.image(0, 0, playerSheet(DEFAULT_AVATAR), 0).setOrigin(0));
    this.paper = this.add.graphics();
    this.lines = SLOTS.map(() =>
      [name, line, house].map(({ font, size }) => washiText(this, font, size, 1)),
    );
    this.title = washiText(this, title.font, title.size, 1)
      .setColor(PAPER)
      .setShadow(0, 2, INK, 0, false, true);
    this.labels = Array.from({ length: MOST_ACTIONS }, () =>
      washiText(this, bar.label.font, bar.label.size, 1),
    );
    this.message = washiText(this, message.font, message.size, 1).setColor(PAPER);
    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const text of [this.title, this.message, ...this.labels, ...this.lines.flat()]) {
        text.setResolution(layout.uiZoom);
      }
      this.desk.setDisplaySize(layout.ui.width, layout.ui.height);
      this.layout();
    });
    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.texts.onChange(() => this.layout()),
    );
  }

  private get slot(): Slot {
    return SLOTS[this.chosen] ?? 1;
  }

  private get view(): SlotView<GameSave> | undefined {
    return this.slots.find(({ slot }) => slot === this.slot);
  }

  private offered(): readonly NotebookAction[] {
    return notebookActions(this.view, this.erased?.slot === this.slot);
  }

  override update(time: number, delta: number): void {
    // The chosen one breathes.
    const view = this.view;
    if (view?.save != null) this.bust(this.chosen, idleRow(time));
    // The undo's seconds wait for a write or a file picker.
    if (this.busy) return;
    if (this.erased !== null) this.countDown(this.erased, delta);
    if (this.actions.justPressed('cancel') || this.actions.justPressed('menu')) {
      this.cancel();
      return;
    }
    const before = [this.chosen, this.action];
    const moves = gridMoves(this.actions);
    for (const move of moves) {
      if (move === 'down') this.action ??= 0;
      else if (move === 'up') this.action = null;
      else {
        const by = move === 'right' ? 1 : -1;
        const count = this.action === null ? SLOTS.length : this.offered().length;
        const at = ((this.action ?? this.chosen) + by + count) % count;
        if (this.action === null) this.chosen = at;
        else this.action = at;
      }
    }
    const taps = this.tapped();
    if (before[0] !== this.chosen || before[1] !== this.action) {
      this.disarm();
      playSfx(this, 'menuMove');
      this.layout();
    }
    if (this.actions.justPressed('confirm') || taps) this.confirm();
  }

  /**
   * A book is chosen by a click or a finger, and opened by another one: the
   * mouse on its way to the bar chooses nothing. On the bar, as in every menu.
   * True if what is under the cursor is taken.
   */
  private tapped(): boolean {
    const at = notebooksLayout(this.screen.ui, this.chosen);
    const book = aimOn(
      this,
      this.screen,
      at.books.map(({ cover }) => cover),
    );
    if (book?.takes === true) {
      const again = book.at === this.chosen;
      this.chosen = book.at;
      this.action = null;
      return again;
    }
    const button = aimOn(this, this.screen, this.buttons());
    if (button === null) return false;
    this.action = button.at;
    return button.takes;
  }

  private cancel(): void {
    if (this.asked) {
      playSfx(this, 'cancel');
      this.disarm();
      this.layout();
    } else if (this.erased !== null) {
      playSfx(this, 'confirm');
      this.undo(this.erased);
    } else {
      playSfx(this, 'cancel');
      this.end({ kind: 'back' });
    }
  }

  private confirm(): void {
    playSfx(this, 'confirm');
    const offered = this.offered();
    if (this.action === null) {
      const [first = 'back'] = offered;
      // What a book opens on; one that cannot be read opens on nothing: the bar says what is left to do.
      if (first === 'play' || first === 'begin') this.act(first);
      else {
        this.action = 0;
        this.layout();
      }
      return;
    }
    this.act(offered[this.action] ?? 'back');
  }

  private act(action: NotebookAction): void {
    const { slot } = this;
    if (action !== 'import') this.disarm();
    switch (action) {
      case 'play':
      case 'begin':
        this.end({ kind: action, slot });
        return;
      case 'back':
        this.end({ kind: 'back' });
        return;
      case 'undo':
        if (this.erased !== null) this.undo(this.erased);
        return;
      case 'export':
        this.run(() => this.exportFile());
        return;
      case 'erase':
        this.run(() => this.erase());
        return;
      case 'import':
        // Over a game, it asks first: nothing would bring it back.
        if (coverOf(this.view) !== 'blank' && !this.asked) {
          this.asked = true;
          this.show('notebooks.importConfirm');
        } else this.run(() => this.importFile());
    }
  }

  /** Leaves: what was just emptied stays so. */
  private end(end: NotebooksEnd): void {
    this.scene.stop();
    this.call.done(end);
  }

  /** Runs an async action with input off, and shows its error if it fails. */
  private run(action: () => Promise<void>): void {
    this.busy = true;
    action()
      .catch((error: unknown) => {
        // A refused file is the player's, not a bug: a warning is enough.
        if (error instanceof SaveError) {
          console.warn('Import refused:', error.message);
          this.show(error.fault === 'newer' ? 'save.invalidNewer' : 'save.invalid');
        } else {
          console.error(error);
          this.show('save.failed');
        }
      })
      .finally(() => (this.busy = false));
  }

  private async exportFile(): Promise<void> {
    const { slot, view } = this;
    const today = new Date().toISOString().slice(0, 10);
    if (view?.save != null) {
      const day = view.save.savedAt.slice(0, 10);
      downloadText(`onmyo-slot${slot}-${day}.json`, toFileText(view.save));
      this.show('save.exported');
      return;
    }
    // It cannot be read: its own content, to open it another day (#179).
    const raw = await this.auto.saves.raw(slot);
    downloadText(`onmyo-slot${slot}-unreadable-${today}.json`, JSON.stringify(raw, null, 2));
    this.show('notebooks.exportedRaw');
  }

  /** Puts the file's game in the chosen notebook, then shows the title again on it. */
  private async importFile(): Promise<void> {
    const text = await pickTextFile();
    this.disarm();
    this.layout();
    if (text === null) return;
    await this.auto.bring(this.slot, gameSaveFromFile(text));
    window.location.reload();
    // Input stays off until the page is gone.
    await new Promise(() => undefined);
  }

  /** Empties the notebook at once, with no question: the bar then undoes it for a while. */
  private async erase(): Promise<void> {
    const { slot, view } = this;
    if (view === undefined) return;
    const undo = await this.auto.erase(slot);
    // The auto-save logged why: the game is kept.
    if (undo === null) {
      this.show('save.eraseFailed');
      return;
    }
    this.erased = { slot, undo, held: view, leftMs: SAVE_PANEL.undoMs };
    this.action = 0;
    this.setView({ slot, save: null, fault: null });
    this.show('notebooks.erased');
  }

  private undo(erased: Erased): void {
    this.run(async () => {
      try {
        await erased.undo();
      } catch (error) {
        // Still empty, still undoable: the seconds left go on.
        console.error('Undo failed:', error);
        this.show('save.undoFailed');
        return;
      }
      this.erased = null;
      this.chosen = SLOTS.indexOf(erased.slot);
      this.action = null;
      this.setView(erased.held);
      this.show('notebooks.restored');
    });
  }

  private countDown(erased: Erased, delta: number): void {
    const shown = secondsLeft(erased);
    erased.leftMs -= delta;
    if (erased.leftMs <= 0) {
      this.erased = null;
      // The undo is gone from the bar: the cursor stays on what it was on.
      if (this.slot === erased.slot && this.action !== null) {
        this.action = Math.max(0, this.action - 1);
      }
      if (this.status === 'notebooks.erased') this.status = null;
      this.layout();
    } else if (secondsLeft(erased) !== shown) this.layout();
  }

  private setView(view: SlotView<GameSave>): void {
    this.slots = this.slots.map((s) => (s.slot === view.slot ? view : s));
  }

  /** Takes back the question, and clears the message. */
  private disarm(): void {
    this.asked = false;
    this.status = null;
  }

  private show(status: string): void {
    this.status = status;
    this.layout();
  }

  private label(action: NotebookAction): string {
    return action === 'undo' && this.erased !== null
      ? this.texts.t('save.undo', { seconds: secondsLeft(this.erased) })
      : this.texts.t(`notebooks.${action}`);
  }

  /** The bar's buttons, round the labels as they are now drawn. */
  private buttons(): readonly { x: number; y: number; width: number; height: number }[] {
    return barButtons(
      this.screen.ui,
      this.offered().map((_, i) => this.labels[i]?.width ?? 0),
    );
  }

  /** What is written on a notebook: the name, the year and the brotherhood, or what it is. */
  private written(view: SlotView<GameSave> | undefined): string[] {
    const t = this.texts;
    if (view === undefined) return [];
    if (view.fault !== null) return [t.t(`save.${view.fault}`)];
    if (view.save === null) return [t.t('notebooks.new'), t.t('notebooks.begin')];
    const { avatar, year, house } = view.save;
    return [
      avatar.name,
      t.t('notebooks.year', { year }),
      ...(house === null ? [] : [HOUSES[house].name]),
    ];
  }

  /** The same, in one line, where a notebook only holds a name. */
  private told(view: SlotView<GameSave> | undefined): string {
    if (view?.save == null) return this.written(view).join(', ');
    const { avatar, year, house } = view.save;
    const whose = this.texts.t('title.saved', { name: avatar.name, year });
    return house === null ? whose : `${whose}, ${HOUSES[house].name}`;
  }

  /** The player's portrait on a notebook: the top of their sheet's frame, in its frame of gold. */
  private bust(i: number, row: number): void {
    const { bust } = NOTEBOOK;
    this.busts[i]
      ?.setFrame(frameAt(SHEET_COLUMN.down, row))
      .setCrop(bust.x, bust.y, bust.width, bust.height);
  }

  /** Writes and draws everything. Only on a change: never once a frame. */
  private layout(): void {
    const { ui } = this.screen;
    const at = notebooksLayout(ui, this.chosen);
    const style = notebooksStyle(ui);
    const g = this.paper.clear();
    const under = this.shade.clear();
    showText(this.title, this.texts.t('notebooks.title'));
    this.title.setFontSize(style.title.size);
    this.title.setPosition(at.title.x, centred(at.title.y, at.title.height, this.title));

    at.books.forEach((book, i) => {
      const view = this.slots.find(({ slot }) => slot === SLOTS[i]);
      const on = i === this.chosen;
      const shadow = on ? 7 : 4;
      const { x, y, width, height } = book.cover;
      under.fillStyle(WASHI_COLORS.ink, 0.45);
      const thick = (NOTEBOOK.edge + shadow) * at.zoom;
      under.fillRect(x + shadow * at.zoom, y + shadow * at.zoom, width + thick, height + thick);
      const shade = on ? 0xffffff : style.book.dimmed;
      this.books[i]
        ?.setTexture(notebookKey(coverOf(view)))
        .setPosition(book.art.x, book.art.y)
        .setScale(at.zoom)
        .setTint(shade);
      const save = view?.save ?? null;
      const { bust } = NOTEBOOK;
      const zoom = bust.zoom * at.zoom;
      this.busts[i]?.setVisible(save !== null);
      if (save !== null) {
        this.busts[i]
          ?.setTexture(playerSheet(avatarOf(save.avatar) ?? DEFAULT_AVATAR), 0)
          .setPosition(book.card.x - bust.x * zoom, book.card.y - bust.y * zoom)
          .setScale(zoom)
          .setTint(shade);
        this.bust(i, 0);
      }
      const written = this.written(view);
      (this.lines[i] ?? []).forEach((text, j) => {
        const box = book.lines[j];
        const words = written[j];
        text.setVisible(box !== undefined && words !== undefined);
        if (box === undefined || words === undefined) return;
        showText(text, words);
        if (j === 0) {
          const { size, least } = style.name;
          text.setFontSize(size);
          text.setFontSize(Math.max(least, shrunkSize(size, text.width, box.width)));
        }
        tint(text, view?.fault != null ? DAMAGED : INK);
        text.setPosition(
          Math.round(box.x + (box.width - text.width) / 2),
          centred(box.y, box.height, text),
        );
      });
    });
    const book = at.books[this.chosen];
    if (book !== undefined && this.action === null) {
      const { x, y, width } = book.cover;
      drawCursor(g, Math.round(x + width / 2), Math.round(y), style.cursor, this.accent);
    }
    this.layoutMessage(at);
    this.layoutBar(at);
  }

  private layoutMessage(at: NotebooksLayout): void {
    const { message } = notebooksStyle(this.screen.ui);
    const words =
      this.status !== null ? this.texts.t(this.status) : at.tells ? this.told(this.view) : '';
    this.message.setVisible(words !== '');
    if (words === '') return;
    showText(this.message, words);
    this.message.setFontSize(message.size);
    const { width } = this.message;
    const x = Math.round((this.screen.ui.width - width) / 2);
    this.message.setPosition(x, centred(at.message.y, at.message.height, this.message));
    // The table's grain runs behind it.
    this.paper
      .fillStyle(WASHI_COLORS.ink, message.alpha)
      .fillRect(
        x - message.padX,
        at.message.y,
        Math.ceil(width) + 2 * message.padX,
        message.height,
      );
  }

  private layoutBar(at: NotebooksLayout): void {
    const g = this.paper;
    const offered = this.offered();
    drawPaper(g, at.bar, this.accent, { innerLine: false });
    this.labels.forEach((label, i) => {
      const action = offered[i];
      label.setVisible(action !== undefined);
      if (action === undefined) return;
      showText(label, this.label(action));
      tint(label, action === 'erase' ? DAMAGED : INK);
    });
    this.buttons().forEach((box, i) => {
      const label = this.labels[i];
      if (label === undefined) return;
      if (i === this.action) {
        drawChosen(g, box);
        drawCursor(g, box.x, box.y + box.height / 2, NOTEBOOKS.cursor - 1, this.accent);
      } else frame(g, box, WASHI_COLORS.ink, SAVE_PANEL.buttons.borderAlpha);
      label.setPosition(
        Math.round(box.x + (box.width - label.width) / 2),
        centred(box.y, box.height, label),
      );
    });
  }
}
