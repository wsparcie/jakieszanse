/**
 * Small in-process TTL cache for expensive read-only endpoints whose data changes about
 * once a year (ELA releases). Deliberately dependency-free; it lives per process, so with
 * several replicas each keeps its own copy, which is fine for statistics.
 */
export class TtlCache {
  private readonly entries = new Map<string, { value: unknown; expires: number }>()

  constructor(
    private readonly ttlMs: number,
    private readonly maxEntries = 200,
  ) {}

  get<T>(key: string): T | undefined {
    const hit = this.entries.get(key)
    if (!hit) return undefined
    if (hit.expires < Date.now()) {
      this.entries.delete(key)
      return undefined
    }
    return hit.value as T
  }

  set(key: string, value: unknown): void {
    if (this.entries.size >= this.maxEntries) {
      // Drop the oldest insertion; the map preserves insertion order.
      const oldest = this.entries.keys().next().value
      if (oldest !== undefined) this.entries.delete(oldest)
    }
    this.entries.set(key, { value, expires: Date.now() + this.ttlMs })
  }

  async wrap<T>(key: string, load: () => Promise<T>): Promise<T> {
    const cached = this.get<T>(key)
    if (cached !== undefined) return cached
    const value = await load()
    this.set(key, value)
    return value
  }

  clear(): void {
    this.entries.clear()
  }
}
