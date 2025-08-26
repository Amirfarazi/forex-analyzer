import { calculateRSI, calculateEMA, calculateSMA, calculateMACD } from '@/lib/technical/indicators'

describe('Technical Indicators', () => {
  const mockPrices = [44, 44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.85, 47.37, 47.2, 47.72, 47.89, 47.6, 47.8, 48.39, 48.42, 48.8, 49.05, 49.2, 48.64, 48.94, 49.58, 50.19, 50.09, 50.36, 50.57, 50.65, 50.43, 49.63, 48.83, 50.33, 51.29, 52.1, 52.48, 51.9, 52.73, 53.05, 53.11, 52.38, 52.95]

  test('calculateRSI should return correct values', () => {
    const rsi = calculateRSI(mockPrices, 14)
    expect(rsi).toHaveLength(26) // 40 - 14 = 26
    expect(rsi[rsi.length - 1]).toBeGreaterThan(0)
    expect(rsi[rsi.length - 1]).toBeLessThan(100)
  })

  test('calculateEMA should return correct values', () => {
    const ema = calculateEMA(mockPrices, 10)
    expect(ema).toHaveLength(31) // 40 - 10 + 1 = 31
    expect(ema[0]).toBeCloseTo(mockPrices.slice(0, 10).reduce((a, b) => a + b) / 10, 2)
  })

  test('calculateSMA should return correct values', () => {
    const sma = calculateSMA(mockPrices, 5)
    expect(sma).toHaveLength(36) // 40 - 5 + 1 = 36
    expect(sma[0]).toBeCloseTo((44 + 44.34 + 44.09 + 44.15 + 43.61) / 5, 2)
  })

  test('calculateMACD should return correct structure', () => {
    const macd = calculateMACD(mockPrices, 12, 26, 9)
    expect(macd).toHaveProperty('macd')
    expect(macd).toHaveProperty('signal')
    expect(macd).toHaveProperty('histogram')
    expect(macd.macd).toHaveLength(15) // 40 - 26 + 1 = 15
  })

  test('indicators should handle insufficient data', () => {
    const shortPrices = [1, 2, 3]
    
    expect(calculateRSI(shortPrices, 14)).toEqual([])
    expect(calculateEMA(shortPrices, 10)).toEqual([])
    expect(calculateSMA(shortPrices, 5)).toEqual([])
  })
})