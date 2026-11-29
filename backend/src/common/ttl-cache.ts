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
