import { NextRequest, NextResponse } from 'next/server'
import { setOpenAIKey } from '@/lib/session'
import { openaiKeySchema } from '@/lib/validation'
import { OpenAIAnalyzer } from '@/lib/openai'
import { getIpRateLimit } from '@/lib/rate-limiter'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting by IP
    const ip = request.ip || 'unknown'
    const ipRateLimit = getIpRateLimit(ip, 10) // 10 requests per minute
    
    await ipRateLimit.schedule(async () => {})

    const body = await request.json()
    
    // Validate input
    const validation = openaiKeySchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'فرمت کلید API نامعتبر است' },
        { status: 400 }
      )
    }

    const { apiKey } = validation.data

    // Test OpenAI connection
    const analyzer = new OpenAIAnalyzer(apiKey)
    const isValid = await analyzer.testConnection()

    if (!isValid) {
      return NextResponse.json(
        { error: 'کلید API نامعتبر است یا اتصال برقرار نشد' },
        { status: 401 }
      )
    }

    // Store API key in encrypted session
    await setOpenAIKey(apiKey)

    return NextResponse.json({
      success: true,
      message: 'اتصال با موفقیت برقرار شد'
    })

  } catch (error) {
    console.error('OpenAI key validation error:', error)
    
    if (error.status === 429) {
      return NextResponse.json(
        { error: 'محدودیت نرخ درخواست. لطفاً کمی صبر کنید' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'خطا در تست اتصال' },
      { status: 500 }
    )
  }
}