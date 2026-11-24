import type Phaser from 'phaser';
import { START } from '../../data/maps/zones';
import { Progress } from '../progress/installProgress';
import { onBattleEnd, onZoneChange } from '../scenes/gameEvents';
import { MemoryStore } from '../core/save/SaveStore';
import { Saves } from '../core/save/Saves';
import { parseGameSave, snapshotGame, type GamePlace, type GameSave } from './gameSave';
import { IndexedDbStore } from './IndexedDbStore';

type GameSaves = Saves<GameSave>;

const REGISTRY_KEY = 'save';

/**
 * Saves the game into the current slot at each zone change and after each
 * fight (GAME_DESIGN.md §10.5), and remembers where the player came in.
 */
export class AutoSave {
  /** Writes run one after the other, so the last one always lands last. */
  private queue: Promise<boolean> = Promise.resolve(true);
  /** Set once the slot is erased: no write may fill it again before the reload. */
  private erased = false;

  constructor(
    readonly saves: GameSaves,
    private readonly progress: Progress,
    /** Where the player stands: the zone and the spawn they entered it by. */
    public place: GamePlace,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** The game as it is now, ready to write or export. */
  current(): GameSave {
    return snapshotGame(this.progress, this.place, this.now());
  }

  /**
   * Writes the game now. Resolves to true once written, false if the write
   * failed: logged, not thrown, so play goes on; callers that must not lose
   * the game (slot switch, export) check it.
   */
  save(): Promise<boolean> {
    const save = this.current();
    // Checked once the writes before have landed: an erase that failed lets it through.
    this.queue = this.queue.then(() =>
      this.erased
        ? false
        : this.saves.write(save).then(
            () => true,
            (error: unknown) => {
              console.error('Auto-save failed:', error);
              return false;
            },
          ),
    );
    return this.queue;
  }

  /**
   * Empties the current slot once every pending write has landed, then
   * writes nothing more: the caller reloads the page on a new game.
   * Resolves to false if the erase failed: the game then keeps saving.
   */
  erase(): Promise<boolean> {
    this.erased = true;
    this.queue = this.queue.then(() =>
      this.saves.erase().then(
        () => true,
        (error: unknown) => {
          console.error('Erase failed:', error);
          this.erased = false;
          return false;
        },
      ),
    );
    return this.queue;
  }
}

/**
 * Shares the auto-save with every scene and hooks it to zone changes and
 * fight ends. Call after installProgress, with the slots read at boot.
 */
export function installSave(game: Phaser.Game, saves: GameSaves, progress: Progress): AutoSave {
  const auto = new AutoSave(saves, progress, saves.loaded?.place ?? START);
  game.registry.set(REGISTRY_KEY, auto);
  onZoneChange(game, (change) => {
    auto.place = { zone: change.zone, spawn: change.spawn };
    void auto.save();
  });
  onBattleEnd(game, () => void auto.save());
  return auto;
}

/** IndexedDB normally answers in milliseconds; past this, the game starts without it. */
const OPEN_TIMEOUT_MS = 3000;

/**
 * Reads the slots from IndexedDB before the game starts. If the browser
 * refuses it (some private modes) or never answers, the game still runs,
 * saved for this page only.
 */
export async function openSaves(timeoutMs = OPEN_TIMEOUT_MS): Promise<GameSaves> {
  try {
    return await withTimeout(
      IndexedDbStore.open().then((store) => Saves.open(store, parseGameSave)),
      timeoutMs,
    );
  } catch (error) {
    console.warn('IndexedDB unavailable, saves will not survive a reload:', error);
    return Saves.open(new MemoryStore(), parseGameSave);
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
