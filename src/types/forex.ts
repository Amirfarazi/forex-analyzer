export interface ForexPair {
  symbol: string
  name: string
  category: 'major' | 'minor' | 'exotic'
}

export interface CandleData {
  time: number
  open: number
  high: number
  low: number
  close: number
}

export interface RealtimePrice {
  current: number
  change: number
  changePercent: number
  timestamp: string
}

export type TimeFrame = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d'

export interface MarketData {
  pair: string
  timeframe: TimeFrame
  candles: CandleData[]
  lastUpdate: string
}