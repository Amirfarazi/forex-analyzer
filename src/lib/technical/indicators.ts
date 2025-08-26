// RSI (Relative Strength Index)
export function calculateRSI(closes: number[], period: number = 14): number[] {
  if (closes.length < period + 1) return []
  
  const rsi: number[] = []
  const gains: number[] = []
  const losses: number[] = []
  
  // Calculate initial gains and losses
  for (let i = 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1]
    gains.push(change > 0 ? change : 0)
    losses.push(change < 0 ? -change : 0)
  }
  
  // Calculate initial averages
  let avgGain = gains.slice(0, period).reduce((sum, gain) => sum + gain, 0) / period
  let avgLoss = losses.slice(0, period).reduce((sum, loss) => sum + loss, 0) / period
  
  // Calculate first RSI
  const rs = avgGain / (avgLoss || 0.0001)
  rsi.push(100 - (100 / (1 + rs)))
  
  // Calculate remaining RSI values using smoothed averages
  for (let i = period; i < gains.length; i++) {
    avgGain = ((avgGain * (period - 1)) + gains[i]) / period
    avgLoss = ((avgLoss * (period - 1)) + losses[i]) / period
    
    const rs = avgGain / (avgLoss || 0.0001)
    rsi.push(100 - (100 / (1 + rs)))
  }
  
  return rsi
}

// MACD (Moving Average Convergence Divergence)
export function calculateMACD(
  closes: number[], 
  fastPeriod: number = 12, 
  slowPeriod: number = 26, 
  signalPeriod: number = 9
): { macd: number[]; signal: number[]; histogram: number[] } {
  const fastEMA = calculateEMA(closes, fastPeriod)
  const slowEMA = calculateEMA(closes, slowPeriod)
  
  // Calculate MACD line
  const macd: number[] = []
  const startIndex = Math.max(fastEMA.length - slowEMA.length, 0)
  
  for (let i = 0; i < slowEMA.length; i++) {
    macd.push(fastEMA[startIndex + i] - slowEMA[i])
  }
  
  // Calculate signal line (EMA of MACD)
  const signal = calculateEMA(macd, signalPeriod)
  
  // Calculate histogram
  const histogram: number[] = []
  const histogramStartIndex = macd.length - signal.length
  
  for (let i = 0; i < signal.length; i++) {
    histogram.push(macd[histogramStartIndex + i] - signal[i])
  }
  
  return { macd, signal, histogram }
}

// EMA (Exponential Moving Average)
export function calculateEMA(closes: number[], period: number): number[] {
  if (closes.length < period) return []
  
  const ema: number[] = []
  const multiplier = 2 / (period + 1)
  
  // First EMA is SMA
  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += closes[i]
  }
  ema.push(sum / period)
  
  // Calculate remaining EMAs
  for (let i = period; i < closes.length; i++) {
    const currentEMA = (closes[i] * multiplier) + (ema[ema.length - 1] * (1 - multiplier))
    ema.push(currentEMA)
  }
  
  return ema
}

// SMA (Simple Moving Average)
export function calculateSMA(closes: number[], period: number): number[] {
  if (closes.length < period) return []
  
  const sma: number[] = []
  
  for (let i = period - 1; i < closes.length; i++) {
    const sum = closes.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)
    sma.push(sum / period)
  }
  
  return sma
}

// ATR (Average True Range)
export function calculateATR(
  highs: number[], 
  lows: number[], 
  closes: number[], 
  period: number = 14
): number[] {
  if (highs.length < period + 1) return []
  
  const trueRanges: number[] = []
  
  // Calculate True Range for each period
  for (let i = 1; i < highs.length; i++) {
    const tr1 = highs[i] - lows[i]
    const tr2 = Math.abs(highs[i] - closes[i - 1])
    const tr3 = Math.abs(lows[i] - closes[i - 1])
    
    trueRanges.push(Math.max(tr1, tr2, tr3))
  }
  
  // Calculate ATR using SMA initially, then smoothed average
  const atr: number[] = []
  
  // First ATR is SMA of true ranges
  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += trueRanges[i]
  }
  atr.push(sum / period)
  
  // Calculate remaining ATRs using smoothed average
  for (let i = period; i < trueRanges.length; i++) {
    const currentATR = ((atr[atr.length - 1] * (period - 1)) + trueRanges[i]) / period
    atr.push(currentATR)
  }
  
  return atr
}

// Bollinger Bands
export function calculateBollingerBands(
  closes: number[], 
  period: number = 20, 
  standardDeviations: number = 2
): { upper: number[]; middle: number[]; lower: number[] } {
  const sma = calculateSMA(closes, period)
  const upper: number[] = []
  const middle: number[] = []
  const lower: number[] = []
  
  for (let i = 0; i < sma.length; i++) {
    const dataIndex = i + period - 1
    const priceSlice = closes.slice(dataIndex - period + 1, dataIndex + 1)
    
    // Calculate standard deviation
    const mean = sma[i]
    const squaredDifferences = priceSlice.map(price => Math.pow(price - mean, 2))
    const variance = squaredDifferences.reduce((sum, val) => sum + val, 0) / period
    const stdDev = Math.sqrt(variance)
    
    middle.push(mean)
    upper.push(mean + (stdDev * standardDeviations))
    lower.push(mean - (stdDev * standardDeviations))
  }
  
  return { upper, middle, lower }
}

// Stochastic Oscillator
export function calculateStochastic(
  highs: number[], 
  lows: number[], 
  closes: number[], 
  kPeriod: number = 14, 
  dPeriod: number = 3
): { k: number[]; d: number[] } {
  if (highs.length < kPeriod) return { k: [], d: [] }
  
  const k: number[] = []
  
  for (let i = kPeriod - 1; i < closes.length; i++) {
    const highestHigh = Math.max(...highs.slice(i - kPeriod + 1, i + 1))
    const lowestLow = Math.min(...lows.slice(i - kPeriod + 1, i + 1))
    
    const currentK = ((closes[i] - lowestLow) / (highestHigh - lowestLow)) * 100
    k.push(currentK)
  }
  
  const d = calculateSMA(k, dPeriod)
  
  return { k, d }
}