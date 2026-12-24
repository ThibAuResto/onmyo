/** Where saves live: a small key-value store (IndexedDB in the browser). */
export interface SaveStore {
  /** The value under `key`, or undefined if none. */
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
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

  delete(key: string): Promise<void> {
    this.values.delete(key);
    return Promise.resolve();
  }
}
