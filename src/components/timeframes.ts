import { TimeFrame } from '@/types/forex'

export const TIMEFRAMES: { value: TimeFrame; label: string; seconds: number }[] = [
  { value: '1m', label: '1 دقیقه', seconds: 60 },
  { value: '5m', label: '5 دقیقه', seconds: 300 },
  { value: '15m', label: '15 دقیقه', seconds: 900 },
  { value: '30m', label: '30 دقیقه', seconds: 1800 },
  { value: '1h', label: '1 ساعت', seconds: 3600 },
  { value: '4h', label: '4 ساعت', seconds: 14400 },
  { value: '1d', label: '1 روز', seconds: 86400 },
]

export const DEFAULT_TIMEFRAME: TimeFrame = '1h'

export const ANALYSIS_TIMEFRAMES: TimeFrame[] = ['5m', '15m', '30m', '1h']