export interface TechnicalIndicators {
  rsi: number
  macd: {
    macd: number
    signal: number
    histogram: number
  }
  ema20: number
  ema50: number
  ema200: number
  atr: number
  bollinger: {
    upper: number
    middle: number
    lower: number
  }
}

export interface TimeFrameAnalysis {
  position: 'long' | 'short' | 'neutral'
  entry_zone: string
  stop_loss: string
  take_profit: string
  rr_ratio: string
  confidence: number
  reasoning: string[]
  cautions: string[]
  disclaimer: string
}

export interface AnalysisResult {
  pair: string
  generated_at: string
  timeframes: {
    '5m': TimeFrameAnalysis
    '15m': TimeFrameAnalysis
    '30m': TimeFrameAnalysis
    '1h': TimeFrameAnalysis
  }
}

export interface AnalysisRequest {
  pair: string
  timeframes?: string[]
}