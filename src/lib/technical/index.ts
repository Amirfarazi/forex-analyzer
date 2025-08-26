import { CandleData, TimeFrame } from '@/types/forex'
import { TechnicalIndicators } from '@/types/analysis'
import * as indicators from './indicators'

export interface TechnicalAnalysisResult {
  timeframe: TimeFrame
  indicators: TechnicalIndicators
  trend: 'bullish' | 'bearish' | 'neutral'
  momentum: 'strong' | 'weak' | 'neutral'
  volatility: 'high' | 'normal' | 'low'
  keyLevels: {
    support: number[]
    resistance: number[]
  }
}

export class TechnicalAnalyzer {
  
  static analyze(candles: CandleData[], timeframe: TimeFrame): TechnicalAnalysisResult {
    if (candles.length < 50) {
      throw new Error('Insufficient data for technical analysis')
    }

    const closes = candles.map(c => c.close)
    const highs = candles.map(c => c.high)
    const lows = candles.map(c => c.low)
    const volumes = candles.map(() => 1000) // Mock volume data

    // Calculate indicators
    const rsi = indicators.calculateRSI(closes, 14)
    const macd = indicators.calculateMACD(closes, 12, 26, 9)
    const ema20 = indicators.calculateEMA(closes, 20)
    const ema50 = indicators.calculateEMA(closes, 50)
    const ema200 = indicators.calculateEMA(closes, 200)
    const atr = indicators.calculateATR(highs, lows, closes, 14)
    const bollinger = indicators.calculateBollingerBands(closes, 20, 2)

    const latest = {
      rsi: rsi[rsi.length - 1] || 50,
      macd: {
        macd: macd.macd[macd.macd.length - 1] || 0,
        signal: macd.signal[macd.signal.length - 1] || 0,
        histogram: macd.histogram[macd.histogram.length - 1] || 0
      },
      ema20: ema20[ema20.length - 1] || closes[closes.length - 1],
      ema50: ema50[ema50.length - 1] || closes[closes.length - 1],
      ema200: ema200[ema200.length - 1] || closes[closes.length - 1],
      atr: atr[atr.length - 1] || 0.001,
      bollinger: {
        upper: bollinger.upper[bollinger.upper.length - 1] || closes[closes.length - 1],
        middle: bollinger.middle[bollinger.middle.length - 1] || closes[closes.length - 1],
        lower: bollinger.lower[bollinger.lower.length - 1] || closes[closes.length - 1]
      }
    }

    // Determine trend
    const currentPrice = closes[closes.length - 1]
    let trend: 'bullish' | 'bearish' | 'neutral' = 'neutral'
    
    if (currentPrice > latest.ema20 && latest.ema20 > latest.ema50 && latest.ema50 > latest.ema200) {
      trend = 'bullish'
    } else if (currentPrice < latest.ema20 && latest.ema20 < latest.ema50 && latest.ema50 < latest.ema200) {
      trend = 'bearish'
    }

    // Determine momentum
    let momentum: 'strong' | 'weak' | 'neutral' = 'neutral'
    if (latest.rsi > 70 || (latest.macd.macd > latest.macd.signal && Math.abs(latest.macd.histogram) > 0.001)) {
      momentum = 'strong'
    } else if (latest.rsi < 30 || (latest.macd.macd < latest.macd.signal && Math.abs(latest.macd.histogram) > 0.001)) {
      momentum = 'strong' // Strong in opposite direction
    } else {
      momentum = 'weak'
    }

    // Determine volatility
    const avgATR = atr.slice(-10).reduce((sum, val) => sum + val, 0) / 10
    const priceRange = Math.max(...closes.slice(-20)) - Math.min(...closes.slice(-20))
    const volatilityRatio = avgATR / (priceRange / 20)
    
    let volatility: 'high' | 'normal' | 'low' = 'normal'
    if (volatilityRatio > 0.8) volatility = 'high'
    else if (volatilityRatio < 0.3) volatility = 'low'

    // Find key levels (simplified)
    const keyLevels = this.findKeyLevels(candles.slice(-100))

    return {
      timeframe,
      indicators: {
        rsi: latest.rsi,
        macd: latest.macd,
        ema20: latest.ema20,
        ema50: latest.ema50,
        ema200: latest.ema200,
        atr: latest.atr,
        bollinger: latest.bollinger
      },
      trend,
      momentum,
      volatility,
      keyLevels
    }
  }

  private static findKeyLevels(candles: CandleData[]): { support: number[]; resistance: number[] } {
    const highs = candles.map(c => c.high)
    const lows = candles.map(c => c.low)
    
    // Simple pivot point detection
    const support: number[] = []
    const resistance: number[] = []
    
    // Find local minima and maxima
    for (let i = 2; i < lows.length - 2; i++) {
      if (lows[i] < lows[i-1] && lows[i] < lows[i-2] && 
          lows[i] < lows[i+1] && lows[i] < lows[i+2]) {
        support.push(lows[i])
      }
      
      if (highs[i] > highs[i-1] && highs[i] > highs[i-2] && 
          highs[i] > highs[i+1] && highs[i] > highs[i+2]) {
        resistance.push(highs[i])
      }
    }
    
    // Return most recent levels
    return {
      support: support.slice(-3),
      resistance: resistance.slice(-3)
    }
  }
}