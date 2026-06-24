import {
  createMemoryAuthAccessCacheStore,
  resetAuthAccessCacheStore,
  setAuthAccessCacheStore,
} from "@/modules/auth/access-cache";

describe("auth access cache store", () => {
  afterEach(() => {
    resetAuthAccessCacheStore();
  });

  it("supports replacing the active cache store", async () => {
    const customStore = {
      clear: vi.fn(),
      delete: vi.fn(),
      get: vi.fn(),
      set: vi.fn(),
    };

    setAuthAccessCacheStore(customStore);

    const { authAccessCacheStore } = await import("@/modules/auth/access-cache");
    await authAccessCacheStore.set("user-1", null, 1000);
    await authAccessCacheStore.delete("user-1");

    expect(customStore.set).toHaveBeenCalledWith("user-1", null, 1000);
    expect(customStore.delete).toHaveBeenCalledWith("user-1");
  });

  it("expires memory store entries by ttl", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    const store = createMemoryAuthAccessCacheStore<string>();
    await store.set("user-1", "cached", 1000);
    expect(await store.get("user-1")).toBe("cached");

    vi.setSystemTime(new Date(Date.now() + 1001));
    expect(await store.get("user-1")).toBeUndefined();

    vi.useRealTimers();
  });
});
