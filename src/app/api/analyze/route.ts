import { NextRequest, NextResponse } from 'next/server'
import { getOpenAIKey } from '@/lib/session'
import { analysisRequestSchema } from '@/lib/validation'
import { OpenAIAnalyzer } from '@/lib/openai'
import { forexDataService } from '@/lib/forex-data'
import { newsService } from '@/lib/news'
import { TechnicalAnalyzer } from '@/lib/technical'
import { getIpRateLimit } from '@/lib/rate-limiter'
import { ANALYSIS_TIMEFRAMES } from '@/constants/timeframes'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.ip || 'unknown'
    const ipRateLimit = getIpRateLimit(ip, 5) // 5 requests per minute
    
    await ipRateLimit.schedule(async () => {})

    // Get OpenAI API key from session
    const openaiKey = await getOpenAIKey()
    if (!openaiKey) {
      return NextResponse.json(
        { error: 'کلید OpenAI یافت نشد. لطفاً دوباره وارد کنید' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate input
    const validation = analysisRequestSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'پارامترهای نامعتبر' },
        { status: 400 }
      )
    }

    const { pair } = validation.data
    const formattedPair = pair.replace('/', '-')
    
    // Gather data for analysis
    console.log('Starting analysis for:', pair)
    
    // 1. Get technical data for all timeframes
    const technicalData: any = {}
    for (const timeframe of ANALYSIS_TIMEFRAMES) {
      try {
        const candles = await forexDataService.getIntradayCandles(formattedPair, timeframe)
        if (candles.length > 0) {
          const analysis = TechnicalAnalyzer.analyze(candles, timeframe)
          technicalData[timeframe] = analysis
        }
      } catch (error) {
        console.error(`Technical analysis failed for ${timeframe}:`, error)
        // Continue with other timeframes
      }
    }

    // 2. Get current price context
    let priceContext = {}
    try {
      const currentPrice = await forexDataService.getRealtimePrice(formattedPair)
      priceContext = {
        current_price: currentPrice.current,
        daily_change: currentPrice.change,
        daily_change_percent: currentPrice.changePercent
      }
    } catch (error) {
      console.error('Price context error:', error)
    }

    // 3. Get news summary
    let newsSummary = {}
    try {
      const news = await newsService.getNews({ pair, limit: 20, hours: 24 })
      const sentimentCounts = news.reduce((acc, item) => {
        const sentiment = newsService.analyzeSentiment(item.title + ' ' + (item.description || ''))
        acc[sentiment.label]++
        return acc
      }, { positive: 0, negative: 0, neutral: 0 })

      newsSummary = {
        total_articles: news.length,
        sentiment_breakdown: sentimentCounts,
        recent_headlines: news.slice(0, 5).map(item => item.title)
      }
    } catch (error) {
      console.error('News summary error:', error)
    }

    // 4. Prepare analysis data for OpenAI
    const analysisData = {
      pair,
      technical: technicalData,
      price_context: priceContext,
      news_summary: newsSummary,
      risk_note: 'معاملات فارکس دارای ریسک بالا است و ممکن است منجر به از دست دادن کل سرمایه شود.'
    }

    // 5. Send to OpenAI for analysis
    const analyzer = new OpenAIAnalyzer(openaiKey)
    const result = await analyzer.analyzeForex(analysisData)

    console.log('Analysis completed for:', pair)
    
    return NextResponse.json(result)

  } catch (error) {
    console.error('Analysis API error:', error)
    
    if (error.message.includes('محدودیت نرخ')) {
      return NextResponse.json(
        { error: 'محدودیت نرخ درخواست. لطفاً کمی صبر کنید' },
        { status: 429 }
      )
    }
    
    if (error.message.includes('کلید API نامعتبر')) {
      return NextResponse.json(
        { error: 'کلید OpenAI نامعتبر است' },
        { status: 401 }
      )
    }
    
    return NextResponse.json(
      { error: error.message || 'خطا در تحلیل' },
      { status: 500 }
    )
  }
}