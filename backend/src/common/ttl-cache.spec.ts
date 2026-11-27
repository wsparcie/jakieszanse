import { TtlCache } from './ttl-cache'

describe('TtlCache', () => {
  it('returns a stored value until it expires', async () => {
    const cache = new TtlCache(20)
    cache.set('k', 'v')
    expect(cache.get('k')).toBe('v')
    await new Promise((r) => setTimeout(r, 35))
    expect(cache.get('k')).toBeUndefined()
  })

  it('wrap loads once and serves the cached value afterwards', async () => {
    const cache = new TtlCache(1000)
    const load = jest.fn().mockResolvedValue(42)
    expect(await cache.wrap('answer', load)).toBe(42)
    expect(await cache.wrap('answer', load)).toBe(42)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('evicts the oldest entry when it is full', () => {
    const cache = new TtlCache(1000, 2)
    cache.set('a', 1)
    cache.set('b', 2)
    cache.set('c', 3) // evicts 'a'
    expect(cache.get('a')).toBeUndefined()
    expect(cache.get('b')).toBe(2)
    expect(cache.get('c')).toBe(3)
  })
})
