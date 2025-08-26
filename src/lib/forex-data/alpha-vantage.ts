import axios from 'axios'
import { ForexPair, CandleData, RealtimePrice, TimeFrame } from '@/types/forex'
import { ForexDataProvider } from './index'
import { alphaVantageRateLimit } from '@/lib/rate-limiter'

export class AlphaVantageProvider implements ForexDataProvider {
  private apiKey: string
  private baseUrl = 'https://www.alphavantage.co/query'

  constructor() {
    this.apiKey = process.env.ALPHAVANTAGE_API_KEY!
    if (!this.apiKey) {
      console.warn('Alpha Vantage API key not found')
    }
  }

  async getSymbols(): Promise<ForexPair[]> {
    // Alpha Vantage doesn't provide a symbols endpoint
    // Return empty array to use fallback
    return []
  }

  async getIntradayCandles(pair: string, interval: TimeFrame): Promise<CandleData[]> {
    if (!this.apiKey) {
      throw new Error('Alpha Vantage API key not configured')
    }

    const formattedPair = pair.replace('-', '')
    const from_symbol = formattedPair.slice(0, 3)
    const to_symbol = formattedPair.slice(3, 6)

    const intervalMap: Record<TimeFrame, string> = {
      '1m': '1min',
      '5m': '5min',
      '15m': '15min',
      '30m': '30min',
      '1h': '60min',
      '4h': '60min', // Will need aggregation
      '1d': '1d'
    }

    const alphaInterval = intervalMap[interval]
    if (!alphaInterval) {
      throw new Error(`Unsupported interval: ${interval}`)
    }

    return alphaVantageRateLimit.schedule(async () => {
      try {
        const response = await axios.get(this.baseUrl, {
          params: {
            function: 'FX_INTRADAY',
            from_symbol,
            to_symbol,
            interval: alphaInterval,
            apikey: this.apiKey,
            outputsize: 'compact'
          },
          timeout: 10000
        })

        const data = response.data

        if (data['Error Message']) {
          throw new Error(data['Error Message'])
        }

        if (data['Note']) {
          throw new Error('API call frequency limit reached')
        }

        const timeSeriesKey = `Time Series FX (${alphaInterval})`
        const timeSeries = data[timeSeriesKey]

        if (!timeSeries) {
          throw new Error('No time series data found')
        }

        const candles: CandleData[] = Object.entries(timeSeries)
          .map(([timestamp, values]: [string, any]) => ({
            time: Math.floor(new Date(timestamp).getTime() / 1000),
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
          }))
          .sort((a, b) => a.time - b.time)

        // Handle 4h aggregation
        if (interval === '4h' && alphaInterval === '60min') {
          return this.aggregateCandles(candles, 4)
        }

        return candles
      } catch (error) {
        console.error('Alpha Vantage API error:', error)
        throw error
      }
    })
  }

  async getRealtimePrice(pair: string): Promise<RealtimePrice> {
    if (!this.apiKey) {
      throw new Error('Alpha Vantage API key not configured')
    }

    const formattedPair = pair.replace('-', '')
    const from_symbol = formattedPair.slice(0, 3)
    const to_symbol = formattedPair.slice(3, 6)

    return alphaVantageRateLimit.schedule(async () => {
      try {
        const response = await axios.get(this.baseUrl, {
          params: {
            function: 'CURRENCY_EXCHANGE_RATE',
            from_currency: from_symbol,
            to_currency: to_symbol,
            apikey: this.apiKey
          },
          timeout: 10000
        })

        const data = response.data

        if (data['Error Message']) {
          throw new Error(data['Error Message'])
        }

        const exchangeRate = data['Realtime Currency Exchange Rate']
        if (!exchangeRate) {
          throw new Error('No exchange rate data found')
        }

        const current = parseFloat(exchangeRate['5. Exchange Rate'])
        const previousClose = current // Alpha Vantage doesn't provide previous close in this endpoint
        
        return {
          current,
          change: 0, // Would need historical data to calculate
          changePercent: 0,
          timestamp: new Date().toISOString()
        }
      } catch (error) {
        console.error('Alpha Vantage price error:', error)
        throw error
      }
    })
  }

  private aggregateCandles(candles: CandleData[], hours: number): CandleData[] {
    const aggregated: CandleData[] = []
    const intervalSeconds = hours * 3600

    for (let i = 0; i < candles.length; i += hours) {
      const group = candles.slice(i, i + hours)
      if (group.length === 0) continue

      const aggregatedCandle: CandleData = {
        time: Math.floor(group[0].time / intervalSeconds) * intervalSeconds,
        open: group[0].open,
        high: Math.max(...group.map(c => c.high)),
        low: Math.min(...group.map(c => c.low)),
        close: group[group.length - 1].close,
      }

      aggregated.push(aggregatedCandle)
    }

    return aggregated
  }
}