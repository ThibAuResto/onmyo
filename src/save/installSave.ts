import type Phaser from 'phaser';
import { START } from '../../data/maps/zones';
import { Progress } from '../progress/installProgress';
import { onBattleEnd, onZoneChange } from '../scenes/gameEvents';
import { snapshot, type Place, type SaveData } from './saveData';
import { IndexedDbStore, MemoryStore } from './SaveStore';
import { Saves } from './Saves';

const REGISTRY_KEY = 'save';

/**
 * Saves the game into the current slot at each zone change and after each
 * fight (GAME_DESIGN.md §10.5), and remembers where the player came in.
 */
export class AutoSave {
  /** Writes run one after the other, so the last one always lands last. */
  private queue: Promise<void> = Promise.resolve();

  constructor(
    readonly saves: Saves,
    private readonly progress: Progress,
    /** Where the player stands: the zone and the spawn they entered it by. */
    public place: Place,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** The game as it is now, ready to write or export. */
  current(): SaveData {
    return snapshot(this.progress, this.place, this.now());
  }

  /** Writes the game now; resolves once written. A failed write is logged, not thrown. */
  save(): Promise<void> {
    const save = this.current();
    this.queue = this.queue
      .then(() => this.saves.write(save))
      .catch((error: unknown) => console.error('Auto-save failed:', error));
    return this.queue;
  }
}

/**
 * Shares the auto-save with every scene and hooks it to zone changes and
 * fight ends. Call after installProgress, with the slots read at boot.
 */
export function installSave(game: Phaser.Game, saves: Saves, progress: Progress): AutoSave {
  const auto = new AutoSave(saves, progress, saves.loaded?.place ?? START);
  game.registry.set(REGISTRY_KEY, auto);
  onZoneChange(game, (change) => {
    auto.place = { zone: change.zone, spawn: change.spawn };
    void auto.save();
  });
  onBattleEnd(game, () => void auto.save());
  return auto;
}

/**
 * Reads the slots from IndexedDB before the game starts. If the browser
 * refuses it (some private modes), the game still runs, saved for this page only.
 */
export async function openSaves(): Promise<Saves> {
  try {
    return await Saves.open(await IndexedDbStore.open());
  } catch (error) {
    console.warn('IndexedDB unavailable, saves will not survive a reload:', error);
    return Saves.open(new MemoryStore());
  }
}

export function autoSaveOf(owner: { readonly registry: Phaser.Data.DataManager }): AutoSave {
  const auto: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(auto instanceof AutoSave)) throw new Error('Save missing: call installSave(game) first');
  return auto;
}
