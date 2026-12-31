import Phaser from 'phaser';
import { SAVE_PANEL, saveStyle, WASHI_COLORS, type WashiFont } from '../../data/ui/washi';
import { playSfx } from '../audio/playSfx';
import { moveInGrid, sameCell, type GridCell } from '../core/menu/grid';
import { gridMoves } from '../core/menu/gridMoves';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import type { ScreenLayout } from '../core/scale';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { accentOf, type Accent } from '../core/ui/accent';
import type { UiRect } from '../core/ui/dialogueBand';
import { pickSlot, SAVE_BUTTONS, saveMenuLayout, type SaveButton } from '../core/ui/saveMenu';
import { WRITTEN } from '../core/ui/savedScroll';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
import { drawScroll } from './savedScrollArt';
import { downloadText, pickTextFile } from '../save/fileTransfer';
import { autoSaveOf, type AutoSave } from '../save/installSave';
import { SaveError, toFileText, type SaveFault } from '../core/save/saveFormat';
import { gameSaveFromFile } from '../save/gameSave';
import { SLOTS, type Slot, type SlotView } from '../core/save/Saves';
import { showText, tint } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';
import { SETTINGS_SCENE } from './SettingsScene';
import {
  centred,
  cssColor,
  dottedLine,
  drawChosen,
  drawCursor,
  drawPageArrow,
  drawPaper,
  frame,
  INK,
  preloadWashi,
  washiText,
} from './washi';
import { aimOn, closingSeal, crossed, pageArrowBox } from './taps';

export const SAVE_MENU_SCENE = 'SaveMenu';

const COLUMN_SIZES = [SLOTS.length, SAVE_BUTTONS.length];
const STONE = cssColor(WASHI_COLORS.stone);
const DAMAGED = cssColor(WASHI_COLORS.damaged);

/**
 * The actions that ask first: a first confirm asks, a second one acts.
 * `leave` is another slot picked from a locked one: this game was never saved
 * (#63). `quit` is the title screen, this game not saved (#341). `take` is the slot played, taken back from another tab (#162).
 */
type Risky = 'import' | 'leave' | 'quit' | 'take';
/** Each one's question: the message line marks it with a diamond. */
const QUESTIONS: Readonly<Record<Risky, string>> = {
  import: 'save.importConfirm',
  leave: 'save.leaveConfirm',
  quit: 'save.leaveConfirm',
  take: 'save.takeConfirm',
};
const QUESTION_KEYS: readonly string[] = Object.values(QUESTIONS);
/** A slot that cannot be read says why: damaged, or from a newer game (#63). */
const FAULT_DETAILS: Readonly<Record<SaveFault, string>> = {
  damaged: 'save.damaged',
  newer: 'save.newer',
};

type Entry = { kind: 'slot'; slot: Slot } | { kind: SaveButton };

/** Left column: the slots. Right column: SAVE_BUTTONS. */
function entryAt({ column, row }: GridCell): Entry {
  if (column === 0) return { kind: 'slot', slot: SLOTS[row] ?? 1 };
  return { kind: SAVE_BUTTONS[row] ?? 'close' };
}

/** A slot just deleted, which can still be put back (#246). */
interface Erased {
  readonly slot: Slot;
  readonly undo: () => Promise<void>;
  /** What the menu showed of it. */
  readonly held: SlotView | undefined;
  leftMs: number;
}

/** The texts of one slot: its name, then its detail. */
interface SlotTexts {
  readonly name: Phaser.GameObjects.Text;
  readonly detail: Phaser.GameObjects.Text;
}

/**
 * The save panel, opened from the world with `menu` (GAME_DESIGN.md §10.5):
 * pick one of the 3 slots, open the settings (#40), export the game to a file,
 * import one, delete a slot, with a few seconds to undo it (#246), or go back to the title (#341).
 * Picking another slot, importing or deleting the game played reloads the page on that game.
 * Drawn as a sheet of washi centred on the world (§9.1, « Sauvegarde »).
 */
export class SaveMenuScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private auto!: AutoSave;
  private accent!: Accent;
  private screen!: ScreenLayout;
  private cursor: GridCell = { column: 0, row: 0 };
  private slots: SlotView[] = [];
  /** Text key shown on the message line after an action; null leaves it empty. */
  private status: string | null = null;
  /** True while a slot list, a write or a file picker is pending: input is ignored. */
  private busy = false;
  /** The button whose question is asked: its next confirm acts. Null when none is. */
  private armed: Risky | null = null;
  /** « Delete » was picked: the next confirm empties the slot under the cursor (#267). */
  private choosing = false;
  /** The slot the cursor was last on: the one « Export » keeps if unreadable. */
  private target: Slot = 1;
  private erased: Erased | null = null;
  /** Set once the page reloads on another game: input stays off. */
  private leaving = false;
  private paper!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private slotTexts: SlotTexts[] = [];
  private labels: Phaser.GameObjects.Text[] = [];
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super(SAVE_MENU_SCENE);
  }

  init(): void {
    this.cursor = { column: 0, row: 0 };
    this.status = null;
    // Input is off until the slots are read. The `menu` press that opened the
    // panel cannot close it anyway: the launch comes a frame after it (#69).
    this.busy = true;
    this.armed = null;
    this.choosing = false;
    this.leaving = false;
    this.erased = null;
    // The list of the last opening is out of date: no details until the new one loads.
    this.slots = [];
    this.slotTexts = [];
    this.labels = [];
  }

  preload(): void {
    preloadWashi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.auto = autoSaveOf(this);
    this.accent = accentOf(progressOf(this.game).year);
    this.target = this.auto.saves.slot;
    this.cursor = { column: 0, row: SLOTS.indexOf(this.target) };

    const { header, slot, buttons, footer } = SAVE_PANEL;
    const text = (font: WashiFont, size: number): Phaser.GameObjects.Text =>
      washiText(this, font, size, 1);
    this.paper = this.add.graphics();
    this.title = text(header.title.font, header.title.size);
    this.slotTexts = SLOTS.map(() => ({
      name: text(slot.name.font, slot.name.size),
      detail: text(slot.detail.font, slot.detail.size),
    }));
    this.labels = SAVE_BUTTONS.map(() => text(buttons.label.font, buttons.label.size));
    this.message = text(footer.text.font, footer.text.size).setLineSpacing(-1);
    const all = [
      this.title,
      ...this.slotTexts.flatMap((s) => [s.name, s.detail]),
      ...this.labels,
      this.message,
    ];

    onScreenResize(this, (layout) => {
      this.screen = layout;
      fitUiCamera(this.cameras.main, layout);
      for (const object of all) object.setResolution(layout.uiZoom);
      this.layout();
    });
    const unsubscribe = this.texts.onChange(() => this.layout());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);
    // Save first, so the current slot shows the game as it is now.
    void this.auto
      .save()
      .then(() => this.auto.saves.slots())
      .then((slots) => {
        this.slots = slots;
        this.layout();
      })
      .catch((error: unknown) => {
        // The menu still opens and closes: only the slot details are missing.
        console.error(error);
        this.show('save.failed');
      })
      .finally(() => (this.busy = false));
  }

  override update(_time: number, delta: number): void {
    // The undo's seconds wait too: for a write, a file picker, the settings.
    if (this.busy) return;
    // Cancel takes back a question first; with none asked, it closes the panel.
    if (this.actions.justPressed('cancel') && this.armed !== null) {
      playSfx(this, 'cancel');
      this.disarm();
      return;
    }
    if (this.actions.justPressed('cancel') && this.choosing) {
      playSfx(this, 'cancel');
      this.endChoice();
      this.disarm();
      return;
    }
    if (this.actions.justPressed('cancel') && this.erased !== null) {
      playSfx(this, 'confirm');
      this.undo(this.erased);
      return;
    }
    if (
      this.actions.justPressed('cancel') ||
      this.actions.justPressed('menu') ||
      crossed(this, this.screen, saveMenuLayout(this.screen.ui).panel)
    ) {
      playSfx(this, 'cancel');
      this.close();
      return;
    }
    const from = this.cursor;
    // One step per press: a slow frame may hold several (#164).
    // While choosing what to delete, the cursor stays on the slots.
    const moves = gridMoves(this.actions).filter(
      (move) => !this.choosing || move === 'up' || move === 'down',
    );
    for (const move of moves) this.cursor = moveInGrid(this.cursor, move, COLUMN_SIZES);
    const tap = this.tapped();
    if (this.cursor.column === 0) this.target = SLOTS[this.cursor.row] ?? this.target;
    // One sound and one redraw per frame, however many moves were pressed in it.
    // Any move, even against an edge, clears the message and takes back the question.
    if (moves.length > 0 || !sameCell(from, this.cursor)) this.disarm();
    if (!sameCell(from, this.cursor)) playSfx(this, 'menuMove');
    if (this.actions.justPressed('confirm') || tap) {
      playSfx(this, 'confirm');
      this.pick(entryAt(this.cursor));
    }
    if (this.erased !== null && !this.busy) this.countDown(this.erased, delta);
  }

  /**
   * Puts the cursor under a finger (#486): true if it takes the item. A slot is
   * taken by a second tap: a slip of the finger neither leaves a game nor deletes one.
   * The mouse over an item puts the cursor there first (#534): one click takes it.
   */
  private tapped(): boolean {
    const at = saveMenuLayout(this.screen.ui);
    const shows = (column: number): boolean =>
      (!at.paged || this.cursor.column === column) && !(this.choosing && column === 1);
    const cells = [at.slots, at.buttons].flatMap((boxes, column) =>
      shows(column) ? boxes.map(({ rect }, row) => ({ rect, column, row })) : [],
    );
    const aim = aimOn(
      this,
      this.screen,
      cells.map(({ rect }) => rect),
    );
    const cell = aim === null ? undefined : cells[aim.at];
    if (cell !== undefined) {
      const again = sameCell(cell, this.cursor);
      this.cursor = { column: cell.column, row: cell.row };
      return aim?.takes === true && (again || cell.column === 1);
    }
    if (!at.paged || this.choosing) return false;
    const to = this.cursor.column === 0 ? 'right' : 'left';
    const { y, height } = at.divider;
    if (aimOn(this, this.screen, [pageArrowBox(at.panel, y + height / 2, to)])?.takes === true) {
      this.cursor = moveInGrid(this.cursor, to, COLUMN_SIZES);
    }
    return false;
  }

  /** Closes the panel. Deleting is then final: the game just deleted cannot be played on. */
  private close(): void {
    if (this.erased?.slot === this.auto.saves.slot) this.reload();
    else this.scene.stop();
  }

  private reload(): void {
    this.busy = true;
    this.leaving = true;
    window.location.reload();
  }

  private countDown(erased: Erased, delta: number): void {
    const shown = secondsLeft(erased);
    erased.leftMs -= delta;
    if (erased.leftMs > 0) {
      if (secondsLeft(erased) !== shown) this.layout();
      return;
    }
    if (erased.slot === this.auto.saves.slot) this.reload();
    else {
      this.erased = null;
      this.layout();
    }
  }

  private pick(entry: Entry): void {
    if (this.choosing && entry.kind === 'slot') {
      this.run(() => this.eraseSlot(entry.slot));
      return;
    }
    switch (entry.kind) {
      case 'close':
        this.close();
        return;
      case 'slot': {
        // Any move takes the question back: the second confirm is on the same slot.
        const { slot, locked } = this.auto.saves;
        const question = entry.slot === slot ? 'take' : 'leave';
        const picked = pickSlot(entry.slot, slot, locked, this.armed === question);
        if (picked === 'here') this.show('save.here');
        else if (picked === 'ask') this.ask(question);
        else {
          this.armed = null;
          this.run(() => this.switchTo(entry.slot));
        }
        return;
      }
      case 'settings':
        // Asleep, not stopped: the world waits for this menu's end, and it comes back as it was.
        this.scene
          .get(SETTINGS_SCENE)
          .events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scene.wake());
        this.scene.launch(SETTINGS_SCENE);
        this.scene.sleep();
        return;
      case 'export':
        this.run(() => this.exportFile());
        return;
      case 'import':
        if (this.ask('import')) this.run(() => this.importFile());
        return;
      case 'erase':
        if (this.erased !== null) this.undo(this.erased);
        else {
          this.choosing = true;
          this.cursor = { column: 0, row: SLOTS.indexOf(this.target) };
          this.disarm();
        }
        return;
      case 'home':
        if (this.armed === 'quit') this.reload();
        else this.run(() => this.quit());
    }
  }

  /** The choice of what to delete is over: back on the button, which undoes it for a while. */
  private endChoice(): void {
    this.choosing = false;
    this.cursor = { column: 1, row: SAVE_BUTTONS.indexOf('erase') };
  }

  /** True on the second confirm of `button`: it may act. On the first, asks its question. */
  private ask(button: Risky): boolean {
    if (this.armed === button) {
      this.armed = null;
      return true;
    }
    this.armed = button;
    this.show(QUESTIONS[button]);
    return false;
  }

  /** Takes back the question, if any, and clears the message line. */
  private disarm(): void {
    this.armed = null;
    this.status = null;
    this.layout();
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
      // Input stays off once the page is reloading: nothing may act in between.
      .finally(() => (this.busy = this.leaving));
  }

  /** Saves the game, then opens the title: the page starts again on it. Not saved, it asks first. */
  private async quit(): Promise<void> {
    // Just deleted: there is nothing to save.
    if (this.erased?.slot === this.auto.saves.slot) {
      this.reload();
      return;
    }
    await this.auto.save();
    const { locked } = this.auto.saves;
    const warning = this.auto.warning();
    // On a slot it cannot read, the page would start a new game, not the title: say why nothing is saved.
    if (warning === null) this.reload();
    else if (locked === 'damaged' || locked === 'newer') this.show(warning);
    else this.ask('quit');
  }

  /** Saves the current game, then plays the other slot from a fresh page. */
  private async switchTo(slot: Slot): Promise<void> {
    // Never leave a slot whose latest play could not be written.
    if ((await this.auto.save()) === 'failed') throw new Error('Save failed: slot not switched');
    await this.auto.saves.choose(slot);
    this.leaving = true;
    window.location.reload();
  }

  private async exportFile(): Promise<void> {
    const save = this.auto.current();
    const day = save.savedAt.slice(0, 10);
    // The slot the cursor was last on cannot be read: its own content, to open it another day (#179).
    const { target } = this;
    if (this.slots.some((view) => view.slot === target && view.fault !== null)) {
      const raw = await this.auto.saves.raw(target);
      downloadText(`onmyo-slot${target}-unreadable-${day}.json`, JSON.stringify(raw, null, 2));
      this.show('save.exportedRaw');
      return;
    }
    // The file holds the game as played: a write that fails is one more reason to give it.
    await this.auto.save();
    // From an unreadable slot, the file holds the game played, not the one kept there.
    const { slot, locked } = this.auto.saves;
    const from = locked === null || locked === 'taken' ? `slot${slot}` : 'new-game';
    downloadText(`onmyo-${from}-${day}.json`, toFileText(save));
    this.show('save.exported');
  }

  /** Replaces the current slot's game with the file's, then reloads on it. */
  private async importFile(): Promise<void> {
    const text = await pickTextFile();
    // No file picked: take the question back, as Cancel would.
    if (text === null) {
      this.disarm();
      return;
    }
    await this.auto.replace(gameSaveFromFile(text));
    this.leaving = true;
    window.location.reload();
  }

  /** Empties a slot at once, with no question: the button then undoes it for a while. */
  private async eraseSlot(slot: Slot): Promise<void> {
    const view = this.slots.find((s) => s.slot === slot);
    if (view !== undefined && view.save === null && view.fault === null) {
      this.show('save.eraseEmpty');
      return;
    }
    const undo = await this.auto.erase(slot);
    this.endChoice();
    // The auto-save logged why: the slot and the game are kept.
    if (undo === null) {
      this.show('save.eraseFailed');
      return;
    }
    this.erased = { slot, undo, held: view, leftMs: SAVE_PANEL.undoMs };
    this.setView({ slot, save: null, fault: null });
    this.disarm();
  }

  private undo(erased: Erased): void {
    this.run(async () => {
      try {
        await erased.undo();
      } catch (error) {
        // Still deleted, still undoable: the seconds left go on.
        console.error('Undo failed:', error);
        this.show('save.undoFailed');
        return;
      }
      this.erased = null;
      this.target = erased.slot;
      if (erased.held !== undefined) this.setView(erased.held);
      this.show('save.restored');
    });
  }

  /** What a slot now holds, without reading them all again: input would wait for it. */
  private setView(view: SlotView): void {
    this.slots = this.slots.map((s) => (s.slot === view.slot ? view : s));
  }

  private show(statusKey: string): void {
    this.status = statusKey;
    this.layout();
  }

  /**
   * Writes every text in the current language and draws the panel for the
   * screen, the cursor on its item. Only on a change: never once a frame.
   */
  private layout(): void {
    const t = this.texts;
    const at = saveMenuLayout(this.screen.ui);
    const asking = this.choosing && this.status === null;
    const confirm = asking || (this.status !== null && QUESTION_KEYS.includes(this.status));

    showText(this.title, t.t('save.title', { n: this.auto.saves.slot }));
    place(this.title, at.title);
    SLOTS.forEach((slot, i) => {
      const texts = this.slotTexts[i];
      const box = at.slots[i];
      if (texts === undefined || box === undefined) return;
      showText(texts.name, t.t('save.slot', { n: slot }));
      place(texts.name, box.name);
      const detail = this.detail(slot);
      showText(texts.detail, detail.text);
      tint(texts.detail, detail.color);
      place(texts.detail, box.detail);
    });
    SAVE_BUTTONS.forEach((key, i) => {
      const label = this.labels[i];
      const box = at.buttons[i];
      if (label === undefined || box === undefined) return;
      const undo = key === 'erase' ? this.erased : null;
      showText(
        label,
        undo === null ? t.t(`save.${key}`) : t.t('save.undo', { seconds: secondsLeft(undo) }),
      );
      place(label, box.label);
    });
    // With nothing else to say, the line warns if the game may not be kept.
    const quiet = this.status === null && this.erased === null && !asking;
    const warning = quiet ? this.auto.warning() : null;
    const key =
      this.status ?? (asking ? 'save.eraseWhich' : this.erased !== null ? 'save.erased' : warning);
    const n = this.erased?.slot ?? this.target;
    const room = confirm ? at.marked : at.message;
    const { font, size } = SAVE_PANEL.footer.text;
    const lines = wrapText(key === null ? '' : t.t(key, { n }), metricsOf(font), size, room.width);
    showText(this.message, lines.join('\n'));
    tint(this.message, warning !== null ? DAMAGED : this.status === 'save.here' ? STONE : INK);
    place(this.message, room);

    const g = this.paper.clear();
    const { header, buttons, dash, cursor, footer } = saveStyle(this.screen.ui);
    drawPaper(g, at.panel, this.accent, { seal: closingSeal(this) });
    drawScroll(g, at.scroll, WRITTEN, this.accent);
    for (const line of [at.headerLine, at.footerLine]) {
      g.fillStyle(WASHI_COLORS.ink, header.lineAlpha);
      g.fillRect(line.x, line.y, line.width, line.height);
    }
    // Compact, one column at a time: the one the cursor is on, an arrow towards the other.
    const shows = (column: number): boolean => !at.paged || this.cursor.column === column;
    for (const { name, detail } of this.slotTexts) {
      name.setVisible(shows(0));
      detail.setVisible(shows(0));
    }
    for (const label of this.labels) label.setVisible(shows(1));
    // No way to the buttons while a slot is chosen to delete.
    if (at.paged && !this.choosing) {
      const to = shows(0) ? 'right' : 'left';
      drawPageArrow(g, at.panel, at.divider.y + at.divider.height / 2, to, this.accent);
    }
    at.slots.forEach(({ rect }, row) => {
      if (!shows(0)) return;
      this.cell(g, rect, this.isChosen({ column: 0, row }), 1);
    });
    if (!at.paged) dottedLine(g, at.divider.x, at.divider.y, at.divider.height, false, dash);
    at.buttons.forEach(({ rect }, row) => {
      if (!shows(1)) return;
      // « Delete » stays lit while the slot is chosen.
      const waiting = this.choosing && SAVE_BUTTONS[row] === 'erase';
      this.cell(g, rect, waiting || this.isChosen({ column: 1, row }), buttons.borderAlpha);
    });
    const chosen =
      this.cursor.column === 0 ? at.slots[this.cursor.row] : at.buttons[this.cursor.row];
    if (chosen !== undefined) {
      const { rect } = chosen;
      drawCursor(g, rect.x, rect.y + rect.height / 2, cursor, this.accent);
    }
    if (confirm) drawCursor(g, at.mark.x, at.mark.y, footer.mark, this.accent);
  }

  private isChosen(cell: GridCell): boolean {
    return sameCell(cell, this.cursor);
  }

  /** An item's box: drawn as chosen, or only its border at `alpha`. */
  private cell(g: Phaser.GameObjects.Graphics, rect: UiRect, chosen: boolean, alpha: number): void {
    if (chosen) drawChosen(g, rect);
    else frame(g, rect, WASHI_COLORS.ink, alpha);
  }

  /** A slot's detail and its colour: empty in stone grey, unreadable in dark red. */
  private detail(slot: Slot): { text: string; color: string } {
    const t = this.texts;
    const view = this.slots.find((s) => s.slot === slot);
    if (view === undefined) return { text: '', color: INK };
    if (view.fault !== null) return { text: t.t(FAULT_DETAILS[view.fault]), color: DAMAGED };
    if (view.save === null) return { text: t.t('save.empty'), color: STONE };
    const creatures = t.t('save.creatures', { count: view.save.bonds.length });
    return {
      text: t.t('save.detail', { name: view.save.avatar.name, year: view.save.year, creatures }),
      color: INK,
    };
  }
}

const secondsLeft = ({ leftMs }: Erased): number => Math.max(1, Math.ceil(leftMs / 1000));

/** A text at the left of its box, centred down it, on whole interface pixels. */
function place(text: Phaser.GameObjects.Text, box: UiRect): void {
  text.setPosition(box.x, centred(box.y, box.height, text));
}
