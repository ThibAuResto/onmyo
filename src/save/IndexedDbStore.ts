import type { Guard, SaveStore } from '../core/save/SaveStore';

const DB_NAME = 'onmyo';
const DB_VERSION = 1;
const STORE = 'saves';

/** The browser's IndexedDB (GAME_DESIGN.md §10.5): one database, one object store. */
export class IndexedDbStore implements SaveStore {
  private constructor(private readonly db: IDBDatabase) {}

  static open(): Promise<IndexedDbStore> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) {
          request.result.createObjectStore(STORE);
        }
      };
      request.onsuccess = () => resolve(new IndexedDbStore(request.result));
      request.onerror = () => reject(request.error ?? new Error('IndexedDB refused to open'));
      request.onblocked = () => reject(new Error('IndexedDB blocked by another tab'));
    });
  }

  get(key: string): Promise<unknown> {
    return this.run('readonly', (store) => store.get(key));
  }

  async put(key: string, value: unknown): Promise<void> {
    await this.run('readwrite', (store) => store.put(value, key));
  }

  putWhile(guard: Guard, key: string, value: unknown): Promise<boolean> {
    return new Promise((resolve, reject) => {
      // One transaction for both: the browser runs no other tab's write inside it.
      const tx = this.db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      let wrote = false;
      const held = store.get(guard.key);
      held.onsuccess = () => {
        if (held.result !== guard.value) return;
        store.put(value, key);
        wrote = true;
      };
      tx.oncomplete = () => resolve(wrote);
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    });
  }

  async delete(key: string): Promise<void> {
    await this.run('readwrite', (store) => store.delete(key));
  }

  /** One request in its own transaction; resolves once the transaction is done. */
  private run<T>(mode: IDBTransactionMode, call: (store: IDBObjectStore) => IDBRequest<T>) {
    return new Promise<T>((resolve, reject) => {
      const tx = this.db.transaction(STORE, mode);
      const request = call(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    });
  }
}
