import axios from 'axios'
import { ForexPair, CandleData, RealtimePrice, TimeFrame } from '@/types/forex'
import { ForexDataProvider } from './index'
import { finnhubRateLimit } from '@/lib/rate-limiter'

export class FinnhubProvider implements ForexDataProvider {
  private apiKey: string
  private baseUrl = 'https://finnhub.io/api/v1'

  constructor() {
    this.apiKey = process.env.FINNHUB_API_KEY!
    if (!this.apiKey) {
      console.warn('Finnhub API key not found')
    }
  }

  async getSymbols(): Promise<ForexPair[]> {
    if (!this.apiKey) {
      return []
    }

    return finnhubRateLimit.schedule(async () => {
      try {
        const response = await axios.get(`${this.baseUrl}/forex/symbol`, {
          params: {
            exchange: 'oanda',
            token: this.apiKey
          },
          timeout: 10000
        })

        const symbols = response.data

        return symbols.map((symbol: any) => ({
          symbol: symbol.symbol.replace('_', '/'),
          name: symbol.description || symbol.symbol,
          category: this.categorizePair(symbol.symbol),
        }))
      } catch (error) {
        console.error('Finnhub symbols error:', error)
        return []
      }
    })
  }

  async getIntradayCandles(pair: string, interval: TimeFrame): Promise<CandleData[]> {
    if (!this.apiKey) {
      throw new Error('Finnhub API key not configured')
    }

    const symbol = this.formatSymbol(pair)
    const resolution = this.mapInterval(interval)
    
    const to = Math.floor(Date.now() / 1000)
    const from = to - (24 * 60 * 60) // 24 hours ago

    return finnhubRateLimit.schedule(async () => {
      try {
        const response = await axios.get(`${this.baseUrl}/forex/candle`, {
          params: {
            symbol,
            resolution,
            from,
            to,
            token: this.apiKey
          },
          timeout: 10000
        })

        const data = response.data

        if (data.s !== 'ok') {
          throw new Error('No data available')
        }

        const candles: CandleData[] = []
        for (let i = 0; i < data.t.length; i++) {
          candles.push({
            time: data.t[i],
            open: data.o[i],
            high: data.h[i],
            low: data.l[i],
            close: data.c[i],
          })
        }

        return candles.sort((a, b) => a.time - b.time)
      } catch (error) {
        console.error('Finnhub candles error:', error)
        throw error
      }
    })
  }

  async getRealtimePrice(pair: string): Promise<RealtimePrice> {
    if (!this.apiKey) {
      throw new Error('Finnhub API key not configured')
    }

    const symbol = this.formatSymbol(pair)

    return finnhubRateLimit.schedule(async () => {
      try {
        const response = await axios.get(`${this.baseUrl}/quote`, {
          params: {
            symbol,
            token: this.apiKey
          },
          timeout: 10000
        })

        const data = response.data

        if (!data.c) {
          throw new Error('No price data available')
        }

        const current = data.c
        const previousClose = data.pc || current
        const change = current - previousClose
        const changePercent = (change / previousClose) * 100

        return {
          current,
          change,
          changePercent,
          timestamp: new Date().toISOString()
        }
      } catch (error) {
        console.error('Finnhub price error:', error)
        throw error
      }
    })
  }

  private formatSymbol(pair: string): string {
    return `OANDA:${pair.replace('/', '_')}`
  }

  private mapInterval(interval: TimeFrame): string {
    const intervalMap: Record<TimeFrame, string> = {
      '1m': '1',
      '5m': '5',
      '15m': '15',
      '30m': '30',
      '1h': '60',
      '4h': '240',
      '1d': 'D'
    }
    return intervalMap[interval]
  }

  private categorizePair(symbol: string): 'major' | 'minor' | 'exotic' {
    const majorPairs = [
      'EUR_USD', 'GBP_USD', 'USD_JPY', 'USD_CHF',
      'AUD_USD', 'USD_CAD', 'NZD_USD'
    ]
    
    const minorPairs = [
      'EUR_GBP', 'EUR_CHF', 'EUR_JPY', 'GBP_JPY',
      'GBP_CHF', 'CHF_JPY', 'AUD_JPY', 'CAD_JPY'
    ]

    if (majorPairs.includes(symbol)) {
      return 'major'
    } else if (minorPairs.includes(symbol)) {
      return 'minor'
    } else {
      return 'exotic'
    }
  }
}