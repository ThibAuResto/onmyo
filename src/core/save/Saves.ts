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

/**
 * Why the current slot refuses writes: it holds a save this game cannot read
 * (#63), or another tab opened the same game since (#162).
 */
export type SlotLock = SaveFault | 'taken';

/** A write refused: the current slot is locked. */
export class SlotLockedError extends Error {
  override readonly name = 'SlotLockedError';
}

const CURRENT_KEY = 'current-slot';

function slotKey(slot: Slot): string {
  return `slot-${slot}`;
}

/** Holds the mark of the last page that opened the slot: the only one that writes there (#162). */
function ownerKey(slot: Slot): string {
  return `owner-${slot}`;
}

/** A mark no other page has. */
function newMark(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/** Marks the slot as this page's. If the store refuses, keeps the mark it has: writes may still go through. */
async function claim(store: SaveStore, slot: Slot): Promise<string | undefined> {
  const mark = newMark();
  try {
    await store.put(ownerKey(slot), mark);
    return mark;
  } catch (error) {
    console.warn(`Save slot ${slot} could not be claimed:`, error);
    return markOf(await store.get(ownerKey(slot)));
  }
}

const markOf = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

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
    private lock: SlotLock | null,
    /** This page's mark on the current slot. */
    private mark: string | undefined,
  ) {}

  /** Reads which slot was played last, and its game. */
  static async open<Save extends SaveData>(
    store: SaveStore,
    parse: SaveParser<Save>,
    /** Aborted when the page no longer waits: the slot is then left to the tab that plays it. */
    signal?: AbortSignal,
  ): Promise<Saves<Save>> {
    const stored = await store.get(CURRENT_KEY);
    signal?.throwIfAborted();
    const slot = isSlot(stored) ? stored : 1;
    // Claimed before it is read: what another tab wrote until now is in it, and it writes no more.
    const mark = await claim(store, slot);
    const { save, fault } = await readSlot(store, parse, slot);
    return new Saves(store, parse, slot, save, fault, mark);
  }

  get slot(): Slot {
    return this.current;
  }

  /** Why the current slot refuses writes. Null when they go through. */
  get locked(): SlotLock | null {
    return this.lock;
  }

  /**
   * Writes the game into the current slot. Rejects with SlotLockedError while
   * the slot is locked: the save it holds is kept, never written over. Finds
   * out here, too, that another tab took the slot.
   */
  async write(save: Save): Promise<void> {
    if (this.lock === null) {
      const guard = { key: ownerKey(this.current), value: this.mark };
      if (await this.store.putWhile(guard, slotKey(this.current), save)) return;
      this.lock = 'taken';
    }
    throw new SlotLockedError(`Slot ${this.current} is ${this.lock}`);
  }

  /** Looks whether another tab took the slot since: `locked` then says so. */
  async check(): Promise<void> {
    const slot = this.current;
    const mark = markOf(await this.store.get(ownerKey(slot)));
    if (slot === this.current && this.lock === null && mark !== this.mark) this.lock = 'taken';
  }

  /** Writes a game the player chose (an imported file) over the current slot, locked or not. */
  async replace(save: Save): Promise<void> {
    this.mark = await claim(this.store, this.current);
    await this.store.put(slotKey(this.current), save);
    this.lock = null;
  }

  /**
   * Puts a new game in `slot`, over what it held, to be played from the next
   * page load on (#271). The slot becomes the current one last: if a write
   * fails, this page still plays the game it had.
   */
  async start(slot: Slot, save: Save): Promise<void> {
    const mark = await claim(this.store, slot);
    if (slot === this.current) this.mark = mark;
    await this.store.put(slotKey(slot), save);
    await this.store.put(CURRENT_KEY, slot);
  }

  /**
   * Empties a slot, unreadable or not: the next page load starts a new game
   * there, and no other tab writes there any more. Resolves to what puts back
   * exactly what it held, lock and tab included; that rejects if another tab
   * started a game there since.
   */
  async erase(slot: Slot = this.current): Promise<() => Promise<void>> {
    const key = ownerKey(slot);
    const owner = await this.store.get(key);
    const here = slot === this.current;
    const { lock, mark: before } = this;
    const mark = here && lock !== 'taken' ? before : newMark();
    if (mark !== owner && mark !== undefined) await this.store.put(key, mark);
    // Read once no other tab writes there: its last game is in it.
    const held = await this.store.get(slotKey(slot));
    const giveBack = async (): Promise<void> => {
      if (mark === owner) return;
      if (owner === undefined) await this.store.delete(key);
      else await this.store.put(key, owner);
    };
    try {
      await this.store.delete(slotKey(slot));
    } catch (error) {
      await giveBack();
      throw error;
    }
    if (here) {
      this.lock = null;
      this.mark = mark;
    }
    return async () => {
      const guard = { key, value: mark };
      if (held !== undefined && !(await this.store.putWhile(guard, slotKey(slot), held))) {
        throw new SlotLockedError(`Slot ${slot} was taken since`);
      }
      await giveBack();
      if (here) {
        this.lock = lock;
        this.mark = before;
      }
    };
  }

  /** Plays `slot` from the next page load on; locked if that slot cannot be read. */
  async choose(slot: Slot): Promise<void> {
    // Read first: if it fails, nothing moves, and no write can reach an unread slot.
    const { fault } = await readSlot(this.store, this.parse, slot);
    await this.store.put(CURRENT_KEY, slot);
    this.mark = await claim(this.store, slot);
    this.current = slot;
    this.lock = fault;
  }

  /** What a slot holds, as it is stored: to keep a save this game cannot read (#179). */
  raw(slot: Slot): Promise<unknown> {
    return this.store.get(slotKey(slot));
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
