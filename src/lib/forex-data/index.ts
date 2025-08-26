import { ForexPair, CandleData, RealtimePrice, TimeFrame } from '@/types/forex'
import { cache, generateCacheKey, CACHE_TTL } from '@/lib/cache'
import { AlphaVantageProvider } from './alpha-vantage'
import { FinnhubProvider } from './finnhub'
import { getStaticPairs } from './static-pairs'

export interface ForexDataProvider {
  getSymbols(): Promise<ForexPair[]>
  getIntradayCandles(pair: string, interval: TimeFrame): Promise<CandleData[]>
  getRealtimePrice(pair: string): Promise<RealtimePrice>
}

class ForexDataService implements ForexDataProvider {
  private providers: ForexDataProvider[]

  constructor() {
    this.providers = [
      new AlphaVantageProvider(),
      new FinnhubProvider(),
    ]
  }

  async getSymbols(): Promise<ForexPair[]> {
    const cacheKey = generateCacheKey.symbols()
    const cached = cache.get<ForexPair[]>(cacheKey)
    
    if (cached) {
      return cached
    }

    // Try each provider
    for (const provider of this.providers) {
      try {
        const symbols = await provider.getSymbols()
        if (symbols.length > 0) {
          cache.set(cacheKey, symbols, CACHE_TTL.SYMBOLS)
          return symbols
        }
      } catch (error) {
        console.error(`Provider failed to get symbols:`, error)
        continue
      }
    }

    // Fallback to static list
    const staticPairs = getStaticPairs()
    cache.set(cacheKey, staticPairs, CACHE_TTL.SYMBOLS)
    return staticPairs
  }

  async getIntradayCandles(pair: string, interval: TimeFrame): Promise<CandleData[]> {
    const cacheKey = generateCacheKey.candles(pair, interval)
    const cached = cache.get<CandleData[]>(cacheKey)
    
    if (cached) {
      return cached
    }

    // Try each provider
    for (const provider of this.providers) {
      try {
        const candles = await provider.getIntradayCandles(pair, interval)
        if (candles.length > 0) {
          cache.set(cacheKey, candles, CACHE_TTL.CANDLES)
          return candles
        }
      } catch (error) {
        console.error(`Provider failed to get candles:`, error)
        continue
      }
    }

    throw new Error('همه ارائه‌دهندگان داده در دسترس نیستند')
  }

  async getRealtimePrice(pair: string): Promise<RealtimePrice> {
    const cacheKey = generateCacheKey.price(pair)
    const cached = cache.get<RealtimePrice>(cacheKey)
    
    if (cached) {
      return cached
    }

    // Try each provider
    for (const provider of this.providers) {
      try {
        const price = await provider.getRealtimePrice(pair)
        cache.set(cacheKey, price, CACHE_TTL.PRICE)
        return price
      } catch (error) {
        console.error(`Provider failed to get price:`, error)
        continue
      }
    }

    throw new Error('قیمت لحظه‌ای در دسترس نیست')
  }
}

// Export singleton instance
export const forexDataService = new ForexDataService()