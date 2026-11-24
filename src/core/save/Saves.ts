import { SaveError, type SaveData } from './saveFormat';
import type { SaveStore } from './SaveStore';

export const SLOTS = [1, 2, 3] as const;
export type Slot = (typeof SLOTS)[number];

/** What the save menu shows for one slot. */
export interface SlotView<Save extends SaveData = SaveData> {
  readonly slot: Slot;
  /** Null when the slot is empty or damaged. */
  readonly save: Save | null;
  /** True when the slot holds something that is not a readable save. */
  readonly damaged: boolean;
}

/** Reads a stored value as a save; throws SaveError if it is not one. */
export type SaveParser<Save extends SaveData> = (raw: unknown) => Save;

const CURRENT_KEY = 'current-slot';

function slotKey(slot: Slot): string {
  return `slot-${slot}`;
}

function isSlot(value: unknown): value is Slot {
  return SLOTS.some((slot) => slot === value);
}

/** The 3 save slots (GAME_DESIGN.md §10.5): which one is played, and what each holds. */
export class Saves<Save extends SaveData = SaveData> {
  private constructor(
    private readonly store: SaveStore,
    private readonly parse: SaveParser<Save>,
    private current: Slot,
    /** The game in the current slot when the page loaded; null for a new game. */
    readonly loaded: Save | null,
  ) {}

  /** Reads which slot was played last, and its game. */
  static async open<Save extends SaveData>(
    store: SaveStore,
    parse: SaveParser<Save>,
  ): Promise<Saves<Save>> {
    const stored = await store.get(CURRENT_KEY);
    const slot = isSlot(stored) ? stored : 1;
    const { save } = await readSlot(store, parse, slot);
    return new Saves(store, parse, slot, save);
  }

  get slot(): Slot {
    return this.current;
  }

  /** Writes the game into the current slot. */
  write(save: Save): Promise<void> {
    return this.store.put(slotKey(this.current), save);
  }

  /** Empties the current slot, damaged or not: the next page load starts a new game there. */
  erase(): Promise<void> {
    return this.store.delete(slotKey(this.current));
  }

  /** Plays `slot` from the next page load on. */
  async choose(slot: Slot): Promise<void> {
    await this.store.put(CURRENT_KEY, slot);
    this.current = slot;
  }

  async slots(): Promise<SlotView<Save>[]> {
    return Promise.all(SLOTS.map((slot) => readSlot(this.store, this.parse, slot)));
  }
}

async function readSlot<Save extends SaveData>(
  store: SaveStore,
  parse: SaveParser<Save>,
  slot: Slot,
): Promise<SlotView<Save>> {
  const raw = await store.get(slotKey(slot));
  if (raw === undefined) return { slot, save: null, damaged: false };
  try {
    return { slot, save: parse(raw), damaged: false };
  } catch (error) {
    if (!(error instanceof SaveError)) throw error;
    console.warn(`Save slot ${slot} is damaged:`, error.message);
    return { slot, save: null, damaged: true };
  }
}
