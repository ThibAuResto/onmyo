import type Phaser from 'phaser';
import { START } from '../../data/maps/zones';
import type { Avatar } from '../../data/player';
import { Progress } from '../progress/installProgress';
import { onBattleEnd, onZoneChange } from '../scenes/gameEvents';
import { MemoryStore, type SaveStore } from '../core/save/SaveStore';
import { Saves, SlotLockedError, type Slot, type SlotLock } from '../core/save/Saves';
import { parseGameSave, snapshotGame, type GamePlace, type GameSave } from './gameSave';
import { IndexedDbStore } from './IndexedDbStore';

type GameSaves = Saves<GameSave>;

const REGISTRY_KEY = 'save';

/** Why the player's game may not be kept: a text key for the save menu's message line. */
export type SaveWarning =
  'save.lockedDamaged' | 'save.lockedNewer' | 'save.lockedTaken' | 'save.volatile' | 'save.failing';

/**
 * What became of a write: written; failed (logged: the slot holds an older
 * game); or refused on purpose, the slot being erased, locked on a save
 * this game cannot read (#63) or taken by another tab (#162), so nothing it held is lost.
 */
export type SaveOutcome = 'saved' | 'failed' | 'refused';

const LOCK_WARNINGS: Readonly<Record<SlotLock, SaveWarning>> = {
  damaged: 'save.lockedDamaged',
  newer: 'save.lockedNewer',
  taken: 'save.lockedTaken',
};

export interface SaveOptions {
  /** True when the slots only live in this page (IndexedDB refused): a reload loses them. */
  readonly volatile?: boolean;
}

/**
 * Saves the game into the current slot at each zone change and after each
 * fight (GAME_DESIGN.md §10.5), and remembers where the player came in.
 */
export class AutoSave {
  /** Writes run one after the other, so the last one always lands last. */
  private queue: Promise<unknown> = Promise.resolve();
  /** Set once the slot is erased: no write may fill it again before the reload, or the undo. */
  private erased = false;
  /** Set while the last write failed: the slot holds an older game than the one played. */
  private failing = false;
  /** A write has landed since the world last asked. */
  private written = false;
  /** What the world was told of: the player hears of each once, until the page reloads. */
  private readonly told = new Set<SaveWarning>();

  constructor(
    readonly saves: GameSaves,
    private readonly progress: Progress,
    /** Where the player stands: the zone and the spawn they entered it by. */
    public place: GamePlace,
    private readonly now: () => Date = () => new Date(),
    private readonly volatile = false,
  ) {}

  /** What the player must be told about their saves, or null when all is well. */
  warning(): SaveWarning | null {
    const lock = this.saves.locked;
    if (lock !== null) return LOCK_WARNINGS[lock];
    if (this.volatile) return 'save.volatile';
    return this.failing ? 'save.failing' : null;
  }

  /**
   * The warning the world shows, by opening the save menu: nothing of this
   * game is kept, or the last write failed (#172). Each is given once, then null.
   */
  notice(): SaveWarning | null {
    const warning = this.warning();
    if (warning === null || this.told.has(warning)) return null;
    this.told.add(warning);
    return warning;
  }

  /** True once after a write landed, for the world to say so (#341); never while a reload loses it. */
  takeWritten(): boolean {
    const written = this.written && !this.volatile;
    this.written = false;
    return written;
  }

  /** The player is back on this page: another tab may have taken the slot meanwhile (#162). */
  check(): Promise<void> {
    const checked = this.queue
      .then(() => this.saves.check())
      .catch((error: unknown) => console.warn('Save slot not checked:', error));
    this.queue = checked;
    return checked;
  }

  /** Whether this page may still write in its slot: not once it is deleted, nor on a game it cannot read. */
  get writes(): boolean {
    return !this.erased && this.saves.locked === null;
  }

  /** The game as it is now, ready to write or export. */
  current(): GameSave {
    return snapshotGame(this.progress, this.place, this.now());
  }

  /**
   * Writes the game now. A failed write is logged, not thrown, so play goes
   * on; a slot switch, which must not lose the game, checks for 'failed'. A locked slot refuses the write and keeps what it holds.
   */
  save(): Promise<SaveOutcome> {
    const save = this.current();
    // Checked once the writes before have landed: an erase that failed lets it through.
    const outcome = this.queue.then((): SaveOutcome | Promise<SaveOutcome> =>
      this.erased || this.saves.locked !== null
        ? 'refused'
        : this.saves.write(save).then(
            (): SaveOutcome => {
              this.failing = false;
              this.written = true;
              return 'saved';
            },
            (error: unknown): SaveOutcome => {
              if (error instanceof SlotLockedError) return 'refused';
              console.error('Auto-save failed:', error);
              this.failing = true;
              return 'failed';
            },
          ),
    );
    this.queue = outcome;
    return outcome;
  }

  /**
   * Writes a game the player chose (an imported file) over the current slot,
   * locked or not, once every pending write has landed: none of them can put
   * the old game back over it. Rejects if the write fails.
   */
  replace(save: GameSave): Promise<void> {
    const replaced = this.queue.then(() => this.saves.replace(save));
    this.queue = replaced.catch(() => undefined);
    return replaced;
  }

  /**
   * Writes a new game in `slot`, at the start of the story, over what it held:
   * the next page load plays it. Rejects if a write fails.
   */
  startNew(slot: Slot, avatar: Avatar): Promise<void> {
    const fresh = new Progress();
    fresh.avatar = avatar;
    return this.bring(slot, snapshotGame(fresh, START, this.now()));
  }

  /** Writes a game in any slot, over what it held: the next page load plays it. Rejects if a write fails. */
  bring(slot: Slot, save: GameSave): Promise<void> {
    const brought = this.queue.then(() => this.saves.start(slot, save));
    this.queue = brought.catch(() => undefined);
    return brought;
  }

  /**
   * Empties a slot once every pending write has landed. If it is the current
   * one, nothing more is written, until the undo or the page's reload on a new
   * game. Resolves to the undo, which rejects if it fails and may be tried
   * again; or to null if the erase failed: the game then keeps saving.
   */
  erase(slot: Slot = this.saves.slot): Promise<(() => Promise<void>) | null> {
    const current = slot === this.saves.slot;
    if (current) this.erased = true;
    const erased = this.queue.then(() =>
      this.saves.erase(slot).then(
        (restore) => () => this.undo(restore, current),
        (error: unknown) => {
          console.error('Erase failed:', error);
          if (current) this.erased = false;
          return null;
        },
      ),
    );
    this.queue = erased;
    return erased;
  }

  private undo(restore: () => Promise<void>, current: boolean): Promise<void> {
    const restored = this.queue.then(restore).then(() => {
      if (current) this.erased = false;
    });
    this.queue = restored.catch(() => undefined);
    return restored;
  }
}

/**
 * Shares the auto-save with every scene and hooks it to zone changes and
 * fight ends. Call after installProgress, with the slots read at boot.
 */
export function installSave(
  game: Phaser.Game,
  saves: GameSaves,
  progress: Progress,
  { volatile = false }: SaveOptions = {},
): AutoSave {
  const place = saves.loaded?.place ?? START;
  const auto = new AutoSave(saves, progress, place, () => new Date(), volatile);
  game.registry.set(REGISTRY_KEY, auto);
  onZoneChange(game, (change) => {
    auto.place = { zone: change.zone, spawn: change.spawn };
    void auto.save();
  });
  onBattleEnd(game, () => void auto.save());
  // Phaser's names for the page shown again, and its window picked again.
  for (const back of ['visible', 'focus']) game.events.on(back, () => void auto.check());
  return auto;
}

/** IndexedDB normally answers in milliseconds; past this, the game starts without it. */
const OPEN_TIMEOUT_MS = 3000;

/**
 * Reads the slots from IndexedDB before the game starts. If the browser
 * refuses it (some private modes) or never answers, the game still runs,
 * saved for this page only, and `volatile` says so.
 */
export async function openSaves(
  timeoutMs = OPEN_TIMEOUT_MS,
  openStore: () => Promise<SaveStore> = () => IndexedDbStore.open(),
): Promise<{ saves: GameSaves; volatile: boolean }> {
  const waiting = new AbortController();
  try {
    const saves = await withTimeout(
      openStore().then((store) => Saves.open(store, parseGameSave, waiting.signal)),
      timeoutMs,
    );
    return { saves, volatile: false };
  } catch (error) {
    // Too late now: it must not take the slot from the tab that plays it.
    waiting.abort();
    console.warn('IndexedDB unavailable, saves will not survive a reload:', error);
    return { saves: await Saves.open(new MemoryStore(), parseGameSave), volatile: true };
  }
}

/** Rejects if `promise` has not settled after `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`No answer after ${ms} ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

export function autoSaveOf(owner: { readonly registry: Phaser.Data.DataManager }): AutoSave {
  const auto: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(auto instanceof AutoSave)) throw new Error('Save missing: call installSave(game) first');
  return auto;
}
