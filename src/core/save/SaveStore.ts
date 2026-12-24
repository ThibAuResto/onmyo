/** What a key must hold for a write to go through. */
export interface Guard {
  readonly key: string;
  readonly value: string | undefined;
}

/** Where saves live: a small key-value store (IndexedDB in the browser). */
export interface SaveStore {
  /** The value under `key`, or undefined if none. */
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  /**
   * Writes only while `guard.key` holds `guard.value` (undefined: nothing), in
   * one go: no other tab can write in between. Resolves to whether it wrote.
   */
  putWhile(guard: Guard, key: string, value: unknown): Promise<boolean>;
  /** Removes the value under `key`; nothing happens if there is none. */
  delete(key: string): Promise<void>;
}

/** For tests, and the fallback when the browser refuses IndexedDB. */
export class MemoryStore implements SaveStore {
  private readonly values = new Map<string, unknown>();

  get(key: string): Promise<unknown> {
    return Promise.resolve(structuredClone(this.values.get(key)));
  }

  put(key: string, value: unknown): Promise<void> {
    this.values.set(key, structuredClone(value));
    return Promise.resolve();
  }

  async putWhile(guard: Guard, key: string, value: unknown): Promise<boolean> {
    if (this.values.get(guard.key) !== guard.value) return false;
    await this.put(key, value);
    return true;
  }

  delete(key: string): Promise<void> {
    this.values.delete(key);
    return Promise.resolve();
  }
}
