export type AuthAccessCacheStore<T> = {
  clear(): Promise<void> | void;
  delete(userId: string): Promise<void> | void;
  get(userId: string): Promise<T | undefined> | T | undefined;
  set(userId: string, value: T, ttlMs: number): Promise<void> | void;
};

type MemoryCacheEntry<T> = {
  expiresAt: number;
  value: T;
};

export function createMemoryAuthAccessCacheStore<T>(): AuthAccessCacheStore<T> {
  const cache = new Map<string, MemoryCacheEntry<T>>();

  return {
    clear() {
      cache.clear();
    },
    delete(userId: string) {
      cache.delete(userId);
    },
    get(userId: string) {
      const cached = cache.get(userId);
      if (!cached) {
        return undefined;
      }

      if (cached.expiresAt <= Date.now()) {
        cache.delete(userId);
        return undefined;
      }

      return cached.value;
    },
    set(userId: string, value: T, ttlMs: number) {
      cache.set(userId, {
        expiresAt: Date.now() + ttlMs,
        value,
      });
    },
  };
}

const defaultAuthAccessCacheStore = createMemoryAuthAccessCacheStore<unknown>();

export let authAccessCacheStore: AuthAccessCacheStore<unknown> = defaultAuthAccessCacheStore;

export function setAuthAccessCacheStore(store: AuthAccessCacheStore<unknown>) {
  authAccessCacheStore = store;
}

export function resetAuthAccessCacheStore() {
  authAccessCacheStore = defaultAuthAccessCacheStore;
}
