import { NextRequest, NextResponse } from 'next/server'
import { forexDataService } from '@/lib/forex-data'
import { forexPairSchema } from '@/lib/validation'
import { getIpRateLimit } from '@/lib/rate-limiter'

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.ip || 'unknown'
    const ipRateLimit = getIpRateLimit(ip, 60) // 60 requests per minute
    
    await ipRateLimit.schedule(async () => {})

    const { searchParams } = new URL(request.url)
    const pair = searchParams.get('pair')

    if (!pair) {
      return NextResponse.json(
        { error: 'پارامتر pair الزامی است' },
        { status: 400 }
      )
    }

    // Format pair for API
    const formattedPair = pair.replace('/', '-')
    
    const price = await forexDataService.getRealtimePrice(formattedPair)
    
    return NextResponse.json({
      pair,
      price,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Price API error:', error)
    
    if (error.message.includes('محدودیت')) {
      return NextResponse.json(
        { error: 'محدودیت نرخ درخواست. لطفاً کمی صبر کنید' },
        { status: 429 }
      )
    }
    
    return NextResponse.json(
      { error: 'خطا در دریافت قیمت لحظه‌ای' },
      { status: 500 }
    )
  }
}