import { NextRequest, NextResponse } from 'next/server'
import { newsService } from '@/lib/news'
import { newsRequestSchema } from '@/lib/validation'
import { getIpRateLimit } from '@/lib/rate-limiter'

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.ip || 'unknown'
    const ipRateLimit = getIpRateLimit(ip, 20) // 20 requests per minute
    
    await ipRateLimit.schedule(async () => {})

    const { searchParams } = new URL(request.url)
    const pair = searchParams.get('pair')
    const limit = parseInt(searchParams.get('limit') || '50')
    const hours = parseInt(searchParams.get('hours') || '24')

    // Validate input
    const validation = newsRequestSchema.safeParse({ pair, limit, hours })
    if (!validation.success) {
      return NextResponse.json(
        { error: 'پارامترهای نامعتبر' },
        { status: 400 }
      )
    }

    const validatedParams = validation.data
    
    const news = await newsService.getNews(validatedParams)
    
    // Simple sentiment analysis for each news item
    const newsWithSentiment = news.map(item => ({
      ...item,
      sentiment: newsService.analyzeSentiment(item.title + ' ' + (item.description || ''))
    }))

    // Create summary
    const sentimentCounts = newsWithSentiment.reduce((acc, item) => {
      acc[item.sentiment.label]++
      return acc
    }, { positive: 0, negative: 0, neutral: 0 })

    const summary = {
      totalArticles: newsWithSentiment.length,
      sentiment: sentimentCounts,
      timeRange: `${hours} ساعت گذشته`,
      topSources: [...new Set(newsWithSentiment.map(item => item.source))].slice(0, 5)
    }
    
    return NextResponse.json({
      news: newsWithSentiment,
      summary,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('News API error:', error)
    
    return NextResponse.json(
      { error: 'خطا در دریافت اخبار' },
      { status: 500 }
    )
  }
}