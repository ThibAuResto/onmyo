import { parseSave, SaveError, type SaveData } from './saveData';
import type { SaveStore } from './SaveStore';

export const SLOTS = [1, 2, 3] as const;
export type Slot = (typeof SLOTS)[number];

/** What the save menu shows for one slot. */
export interface SlotView {
  readonly slot: Slot;
  /** Null when the slot is empty or damaged. */
  readonly save: SaveData | null;
  /** True when the slot holds something that is not a readable save. */
  readonly damaged: boolean;
}

const CURRENT_KEY = 'current-slot';

function slotKey(slot: Slot): string {
  return `slot-${slot}`;
}

function isSlot(value: unknown): value is Slot {
  return SLOTS.some((slot) => slot === value);
}

/** The 3 save slots (GAME_DESIGN.md §10.5): which one is played, and what each holds. */
export class Saves {
  private constructor(
    private readonly store: SaveStore,
    private current: Slot,
    /** The game in the current slot when the page loaded; null for a new game. */
    readonly loaded: SaveData | null,
  ) {}

  /** Reads which slot was played last, and its game. */
  static async open(store: SaveStore): Promise<Saves> {
    const stored = await store.get(CURRENT_KEY);
    const slot = isSlot(stored) ? stored : 1;
    const { save } = await readSlot(store, slot);
    return new Saves(store, slot, save);
  }

  get slot(): Slot {
    return this.current;
  }

  /** Writes the game into the current slot. */
  write(save: SaveData): Promise<void> {
    return this.store.put(slotKey(this.current), save);
  }

  /** Plays `slot` from the next page load on. */
  async choose(slot: Slot): Promise<void> {
    await this.store.put(CURRENT_KEY, slot);
    this.current = slot;
  }

  async slots(): Promise<SlotView[]> {
    return Promise.all(SLOTS.map((slot) => readSlot(this.store, slot)));
  }
}

async function readSlot(store: SaveStore, slot: Slot): Promise<SlotView> {
  const raw = await store.get(slotKey(slot));
  if (raw === undefined) return { slot, save: null, damaged: false };
  try {
    return { slot, save: parseSave(raw), damaged: false };
  } catch (error) {
    if (!(error instanceof SaveError)) throw error;
    console.warn(`Save slot ${slot} is damaged:`, error.message);
    return { slot, save: null, damaged: true };
  }
}
