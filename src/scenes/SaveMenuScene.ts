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
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { progressOf } from '../progress/installProgress';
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

export const SAVE_MENU_SCENE = 'SaveMenu';

const COLUMN_SIZES = [SLOTS.length, SAVE_BUTTONS.length];
const STONE = cssColor(WASHI_COLORS.stone);
const DAMAGED = cssColor(WASHI_COLORS.damaged);

/**
 * The actions that ask first: a first confirm asks, a second one acts.
 * `leave` is another slot picked from a locked one: this game was never saved (#63).
 */
type Risky = 'import' | 'erase' | 'leave';
/** Each one's question: the message line marks it with a diamond. */
const QUESTIONS: Readonly<Record<Risky, string>> = {
  import: 'save.importConfirm',
  erase: 'save.eraseConfirm',
  leave: 'save.leaveConfirm',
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

/** The texts of one slot: its name, then its detail. */
interface SlotTexts {
  readonly name: Phaser.GameObjects.Text;
  readonly detail: Phaser.GameObjects.Text;
}

/**
 * The save panel, opened from the world with `menu` (GAME_DESIGN.md §10.5):
 * pick one of the 3 slots, open the settings (#40), export the game to a file,
 * import one, or delete it.
 * Picking another slot, importing or deleting reloads the page on that game.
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
    this.leaving = false;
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
    this.cursor = { column: 0, row: SLOTS.indexOf(this.auto.saves.slot) };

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

  override update(): void {
    if (this.busy) return;
    // Cancel takes back a question first; with none asked, it closes the panel.
    if (this.actions.justPressed('cancel') && this.armed !== null) {
      this.disarm();
      return;
    }
    if (this.actions.justPressed('cancel') || this.actions.justPressed('menu')) {
      this.scene.stop();
      return;
    }
    const from = this.cursor;
    // One step per press: a slow frame may hold several (#164).
    const moves = gridMoves(this.actions);
    for (const move of moves) this.cursor = moveInGrid(this.cursor, move, COLUMN_SIZES);
    // One sound and one redraw per frame, however many moves were pressed in it.
    // Any move, even against an edge, clears the message and takes back the question.
    if (moves.length > 0) this.disarm();
    if (!sameCell(from, this.cursor)) playSfx(this, 'menuMove');
    if (this.actions.justPressed('confirm')) this.pick(entryAt(this.cursor));
  }

  private pick(entry: Entry): void {
    switch (entry.kind) {
      case 'close':
        this.scene.stop();
        return;
      case 'slot': {
        // Any move takes the question back: the second confirm is on the same slot.
        const { slot, locked } = this.auto.saves;
        const picked = pickSlot(entry.slot, slot, locked !== null, this.armed === 'leave');
        if (picked === 'here') this.show('save.here');
        else if (picked === 'ask') this.ask('leave');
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
        if (this.ask('erase')) this.run(() => this.eraseSlot());
    }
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

  /** Saves the current game, then plays the other slot from a fresh page. */
  private async switchTo(slot: Slot): Promise<void> {
    // Never leave a slot whose latest play could not be written.
    if ((await this.auto.save()) === 'failed') throw new Error('Save failed: slot not switched');
    await this.auto.saves.choose(slot);
    this.leaving = true;
    window.location.reload();
  }

  private async exportFile(): Promise<void> {
    if ((await this.auto.save()) === 'failed') throw new Error('Save failed: nothing exported');
    const save = this.auto.current();
    const day = save.savedAt.slice(0, 10);
    // From a locked slot, the file holds the game played, not the unreadable one kept there.
    const from = this.auto.saves.locked === null ? `slot${this.auto.saves.slot}` : 'new-game';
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

  /** Empties the current slot, then reloads on a new game there: the ceremony. */
  private async eraseSlot(): Promise<void> {
    // The auto-save logged why: the slot and the game are kept.
    if (!(await this.auto.erase())) {
      this.show('save.eraseFailed');
      return;
    }
    this.leaving = true;
    window.location.reload();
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
    const confirm = this.status !== null && QUESTION_KEYS.includes(this.status);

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
      showText(label, t.t(`save.${key}`));
      place(label, box.label);
    });
    // With nothing else to say, the line warns if the game may not be kept.
    const warning = this.status === null ? this.auto.warning() : null;
    const key = this.status ?? warning;
    const room = confirm ? at.marked : at.message;
    const { font, size } = SAVE_PANEL.footer.text;
    const lines = wrapText(key === null ? '' : t.t(key), metricsOf(font), size, room.width);
    showText(this.message, lines.join('\n'));
    tint(this.message, warning !== null ? DAMAGED : this.status === 'save.here' ? STONE : INK);
    place(this.message, room);

    const g = this.paper.clear();
    const { header, buttons, dash, cursor, footer } = saveStyle(this.screen.ui);
    drawPaper(g, at.panel, this.accent, { seal: 'moon' });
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
    if (at.paged) {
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
      this.cell(g, rect, this.isChosen({ column: 1, row }), buttons.borderAlpha);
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
    return { text: t.t('save.detail', { name: view.save.avatar.name, creatures }), color: INK };
  }
}

/** A text at the left of its box, centred down it, on whole interface pixels. */
function place(text: Phaser.GameObjects.Text, box: UiRect): void {
  text.setPosition(box.x, centred(box.y, box.height, text));
}
