import { SaveError, type SaveData, type SaveFault } from './saveFormat';
import type { SaveStore } from './SaveStore';

export const SLOTS = [1, 2, 3] as const;
export type Slot = (typeof SLOTS)[number];

/** What the save menu shows for one slot. */
export interface SlotView<Save extends SaveData = SaveData> {
  readonly slot: Slot;
  /** Null when the slot is empty or unreadable. */
  readonly save: Save | null;
  /** Why the slot holds something that is not a readable save; null when empty or readable. */
  readonly fault: SaveFault | null;
}

/** Reads a stored value as a save; throws SaveError if it is not one. */
export type SaveParser<Save extends SaveData> = (raw: unknown) => Save;

/** A write refused: the current slot holds a save this game cannot read (#63). */
export class SlotLockedError extends Error {
  override readonly name = 'SlotLockedError';
}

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
    private lock: SaveFault | null,
  ) {}

  /** Reads which slot was played last, and its game. */
  static async open<Save extends SaveData>(
    store: SaveStore,
    parse: SaveParser<Save>,
  ): Promise<Saves<Save>> {
    const stored = await store.get(CURRENT_KEY);
    const slot = isSlot(stored) ? stored : 1;
    const { save, fault } = await readSlot(store, parse, slot);
    return new Saves(store, parse, slot, save, fault);
  }

  get slot(): Slot {
    return this.current;
  }

  /**
   * Why the current slot refuses writes: it holds a save this game cannot
   * read, damaged or from a newer game. Null when writes go through.
   */
  get locked(): SaveFault | null {
    return this.lock;
  }

  /**
   * Writes the game into the current slot. Rejects with SlotLockedError while
   * the slot is locked: the save it holds is kept, never written over.
   */
  write(save: Save): Promise<void> {
    if (this.lock !== null)
      return Promise.reject(new SlotLockedError(`Slot ${this.current} is ${this.lock}`));
    return this.store.put(slotKey(this.current), save);
  }

  /** Writes a game the player chose (an imported file) over the current slot, locked or not. */
  async replace(save: Save): Promise<void> {
    await this.store.put(slotKey(this.current), save);
    this.lock = null;
  }

  /**
   * Empties a slot, unreadable or not: the next page load starts a new game
   * there. Resolves to what puts back exactly what it held, lock included.
   */
  async erase(slot: Slot = this.current): Promise<() => Promise<void>> {
    const held = await this.store.get(slotKey(slot));
    const lock = this.lock;
    await this.store.delete(slotKey(slot));
    if (slot === this.current) this.lock = null;
    return async () => {
      if (held !== undefined) await this.store.put(slotKey(slot), held);
      if (slot === this.current) this.lock = lock;
    };
  }

  /** Plays `slot` from the next page load on; locked if that slot cannot be read. */
  async choose(slot: Slot): Promise<void> {
    // Read first: if it fails, nothing moves, and no write can reach an unread slot.
    const { fault } = await readSlot(this.store, this.parse, slot);
    await this.store.put(CURRENT_KEY, slot);
    this.current = slot;
    this.lock = fault;
  }

  /** What each slot holds, for the menu: quiet, the unreadable ones were logged when opened. */
  async slots(): Promise<SlotView<Save>[]> {
    return Promise.all(SLOTS.map((slot) => readSlot(this.store, this.parse, slot, false)));
  }
}

/**
 * Reads one slot. Any error of the parse marks the slot unreadable, a bug in a
 * migration included: only the store's own failure rejects. Logs an
 * unreadable slot when `warn` is set.
 */
async function readSlot<Save extends SaveData>(
  store: SaveStore,
  parse: SaveParser<Save>,
  slot: Slot,
  warn = true,
): Promise<SlotView<Save>> {
  const raw = await store.get(slotKey(slot));
  if (raw === undefined) return { slot, save: null, fault: null };
  try {
    return { slot, save: parse(raw), fault: null };
  } catch (error) {
    const fault = error instanceof SaveError ? error.fault : 'damaged';
    if (warn) console.warn(`Save slot ${slot} cannot be read (${fault}):`, error);
    return { slot, save: null, fault };
  }
}
