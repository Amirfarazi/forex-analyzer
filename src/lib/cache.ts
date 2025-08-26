interface CacheItem<T> {
  data: T
  timestamp: number
  ttl: number
}

class MemoryCache {
  private cache = new Map<string, CacheItem<any>>()
  private maxSize = 1000

  set<T>(key: string, data: T, ttlSeconds: number = 300): void {
    // Clean old entries if cache is too large
    if (this.cache.size >= this.maxSize) {
      this.cleanup()
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlSeconds * 1000,
    })
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key)
    
    if (!item) {
      return null
    }

    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key)
      return null
    }

    return item.data
  }

  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  private cleanup(): void {
    const now = Date.now()
    let deletedCount = 0

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key)
        deletedCount++
      }
    }

    // If we haven't freed enough space, delete oldest entries
    if (deletedCount < this.maxSize * 0.1) {
      const entries = Array.from(this.cache.entries())
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
      
      const deleteCount = Math.floor(this.maxSize * 0.2)
      for (let i = 0; i < deleteCount && i < entries.length; i++) {
        this.cache.delete(entries[i][0])
      }
    }
  }

  // Get cache stats
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    }
  }
}

// Global cache instance
export const cache = new MemoryCache()

// Cache key generators
export const generateCacheKey = {
  candles: (pair: string, interval: string) => `candles:${pair}:${interval}`,
  price: (pair: string) => `price:${pair}`,
  symbols: () => 'symbols:forex',
  news: (pair?: string, hours: number = 24) => `news:${pair || 'all'}:${hours}h`,
  analysis: (pair: string, timeframes: string[]) => `analysis:${pair}:${timeframes.join(',')}`,
}

// Cache TTL constants (in seconds)
export const CACHE_TTL = {
  SYMBOLS: 24 * 60 * 60, // 24 hours
  CANDLES: 60, // 1 minute
  PRICE: 30, // 30 seconds
  NEWS: 15 * 60, // 15 minutes
  ANALYSIS: 5 * 60, // 5 minutes
} as const