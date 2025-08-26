import { NextRequest, NextResponse } from 'next/server'
import { forexDataService } from '@/lib/forex-data'
import { candleRequestSchema } from '@/lib/validation'
import { getIpRateLimit } from '@/lib/rate-limiter'

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.ip || 'unknown'
    const ipRateLimit = getIpRateLimit(ip, 30) // 30 requests per minute
    
    await ipRateLimit.schedule(async () => {})

    const { searchParams } = new URL(request.url)
    const pair = searchParams.get('pair')
    const interval = searchParams.get('interval')

    // Validate input
    const validation = candleRequestSchema.safeParse({ pair, interval })
    if (!validation.success) {
      return NextResponse.json(
        { error: 'پارامترهای نامعتبر' },
        { status: 400 }
      )
    }

    const { pair: validPair, interval: validInterval } = validation.data

    // Format pair for API
    const formattedPair = validPair.replace('/', '-')
    
    const candles = await forexDataService.getIntradayCandles(formattedPair, validInterval)
    
    return NextResponse.json({
      pair: validPair,
      interval: validInterval,
      candles,
      count: candles.length,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Candles API error:', error)
    
    if (error.message.includes('محدودیت')) {
      return NextResponse.json(
        { error: 'محدودیت نرخ درخواست. لطفاً کمی صبر کنید' },
        { status: 429 }
      )
    }
    
    return NextResponse.json(
      { error: 'خطا در دریافت داده‌های نمودار' },
      { status: 500 }
    )
  }
}