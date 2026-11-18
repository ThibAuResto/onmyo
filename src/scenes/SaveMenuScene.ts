import Phaser from 'phaser';
import { playSfx } from '../audio/playSfx';
import { moveInGrid, sameCell, type GridCell, type GridMove } from '../core/menu/grid';
import type { ActionReader } from '../core/input/actions';
import type { Translator } from '../core/i18n/Translator';
import { textsOf } from '../i18n/installI18n';
import { actionsOf } from '../input/installInput';
import { downloadText, pickTextFile } from '../save/fileTransfer';
import { autoSaveOf, type AutoSave } from '../save/installSave';
import { SaveError, toFileText } from '../core/save/saveFormat';
import { gameSaveFromFile } from '../save/gameSave';
import { SLOTS, type Slot, type SlotView } from '../core/save/Saves';
import { BOX, boxAt, preloadPixelUi, showText, TEXT_STYLE } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';

export const SAVE_MENU_SCENE = 'SaveMenu';

/** Space between the box edge and the text, in interface pixels. */
const PAD = 8;
const ROW_HEIGHT = 11;
/** The right column (export, import, close) starts this far into the box. */
const RIGHT_COLUMN_X = 200;
const COLUMNS = 2;
const ROWS = 3;
const MOVES: readonly GridMove[] = ['up', 'down', 'left', 'right'];

type Entry =
  { kind: 'slot'; slot: Slot } | { kind: 'export' } | { kind: 'import' } | { kind: 'close' };

/** Left column: the slots. Right column: export, import, close. */
function entryAt({ column, row }: GridCell): Entry {
  if (column === 0) return { kind: 'slot', slot: SLOTS[row] ?? 1 };
  return (
    [{ kind: 'export' } as const, { kind: 'import' } as const, { kind: 'close' } as const][row] ?? {
      kind: 'close',
    }
  );
}

/**
 * The save panel, opened from the world with `menu` (GAME_DESIGN.md §10.5):
 * pick one of the 3 slots, export the game to a file, or import one.
 * Picking another slot or importing reloads the page on that game.
 */
export class SaveMenuScene extends Phaser.Scene {
  private actions!: ActionReader;
  private texts!: Translator;
  private auto!: AutoSave;
  private cursor: GridCell = { column: 0, row: 0 };
  private slots: SlotView[] = [];
  /** Text key shown on the top line instead of the title, after an action. */
  private status: string | null = null;
  /** True while a slot list, a write or a file picker is pending: input is ignored. */
  private busy = false;
  /** Import replaces the current game: a first confirm asks, a second one imports. */
  private importArmed = false;
  /** The `menu` press that opened the panel must not also close it. */
  private opening = true;
  private title!: Phaser.GameObjects.Text;
  private cells: Phaser.GameObjects.Text[] = [];

  constructor() {
    super(SAVE_MENU_SCENE);
  }

  init(): void {
    this.cursor = { column: 0, row: 0 };
    this.status = null;
    this.opening = true;
    this.busy = true;
    this.importArmed = false;
    this.cells = [];
  }

  preload(): void {
    preloadPixelUi(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.texts = textsOf(this);
    this.auto = autoSaveOf(this);
    this.cursor = { column: 0, row: SLOTS.indexOf(this.auto.saves.slot) };

    // Interface pixels, in a box that follows the bottom of the screen.
    const panel = this.add.container();
    this.title = this.add.text(PAD, PAD - 2, '', TEXT_STYLE);
    panel.add([this.add.image(0, 0, BOX.key).setOrigin(0), this.title]);
    for (let column = 0; column < COLUMNS; column++) {
      for (let row = 0; row < ROWS; row++) {
        const x = PAD + (column === 0 ? 0 : RIGHT_COLUMN_X);
        const y = PAD - 2 + (row + 1) * ROW_HEIGHT;
        const cell = this.add.text(x, y, '', TEXT_STYLE);
        this.cells.push(cell);
        panel.add(cell);
      }
    }
    onScreenResize(this, (layout) => {
      fitUiCamera(this.cameras.main, layout);
      const { left, top } = boxAt(layout.ui);
      panel.setPosition(left, top);
    });

    const unsubscribe = this.texts.onChange(() => this.layout());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);
    this.layout();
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
    if (this.opening) {
      this.opening = false;
      return;
    }
    if (this.busy) return;
    if (this.actions.justPressed('cancel') || this.actions.justPressed('menu')) {
      this.scene.stop();
      return;
    }
    const from = this.cursor;
    for (const move of MOVES) {
      if (this.actions.justPressed(move)) {
        this.cursor = moveInGrid(this.cursor, move, [ROWS, ROWS]);
        this.status = null;
        this.importArmed = false;
        this.layout();
      }
    }
    // One sound per frame, however many moves were pressed in it.
    if (!sameCell(from, this.cursor)) playSfx(this, 'menuMove');
    if (this.actions.justPressed('confirm')) this.pick(entryAt(this.cursor));
  }

  private pick(entry: Entry): void {
    switch (entry.kind) {
      case 'close':
        this.scene.stop();
        return;
      case 'slot':
        if (entry.slot === this.auto.saves.slot) this.show('save.here');
        else this.run(() => this.switchTo(entry.slot));
        return;
      case 'export':
        this.run(() => this.exportFile());
        return;
      case 'import':
        if (!this.importArmed) {
          this.importArmed = true;
          this.show('save.importConfirm');
          return;
        }
        this.importArmed = false;
        this.run(() => this.importFile());
    }
  }

  /** Runs an async action with input off, and shows its error if it fails. */
  private run(action: () => Promise<void>): void {
    this.busy = true;
    action()
      .catch((error: unknown) => {
        // A refused file is the player's, not a bug: a warning is enough.
        if (error instanceof SaveError) {
          console.warn('Import refused:', error.message);
          this.show('save.invalid');
        } else {
          console.error(error);
          this.show('save.failed');
        }
      })
      .finally(() => (this.busy = false));
  }

  /** Saves the current game, then plays the other slot from a fresh page. */
  private async switchTo(slot: Slot): Promise<void> {
    // Never leave a slot whose latest play could not be written.
    if (!(await this.auto.save())) throw new Error('Save failed: slot not switched');
    await this.auto.saves.choose(slot);
    window.location.reload();
  }

  private async exportFile(): Promise<void> {
    if (!(await this.auto.save())) throw new Error('Save failed: nothing exported');
    const save = this.auto.current();
    const day = save.savedAt.slice(0, 10);
    downloadText(`onmyo-slot${this.auto.saves.slot}-${day}.json`, toFileText(save));
    this.show('save.exported');
  }

  /** Replaces the current slot's game with the file's, then reloads on it. */
  private async importFile(): Promise<void> {
    const text = await pickTextFile();
    if (text === null) return;
    await this.auto.saves.write(gameSaveFromFile(text));
    window.location.reload();
  }

  private show(statusKey: string): void {
    this.status = statusKey;
    this.layout();
  }

  /** Writes every line in the current language, with the cursor on its cell. */
  private layout(): void {
    const t = this.texts;
    const title =
      this.status !== null ? t.t(this.status) : t.t('save.title', { n: this.auto.saves.slot });
    showText(this.title, title);
    this.cells.forEach((cell, index) => {
      const at = { column: Math.floor(index / ROWS), row: index % ROWS };
      const selected = at.column === this.cursor.column && at.row === this.cursor.row;
      const label = this.label(entryAt(at));
      showText(cell, `${selected ? '>' : ' '} ${label}`);
    });
  }

  private label(entry: Entry): string {
    const t = this.texts;
    if (entry.kind !== 'slot') return t.t(`save.${entry.kind}`);
    const name = t.t('save.slot', { n: entry.slot });
    const view = this.slots.find((s) => s.slot === entry.slot);
    if (view === undefined) return name;
    const detail = view.damaged
      ? t.t('save.damaged')
      : view.save === null
        ? t.t('save.empty')
        : t.t('save.creatures', { count: view.save.bonds.length });
    return t.t('save.slotLine', { name, detail });
  }
}
