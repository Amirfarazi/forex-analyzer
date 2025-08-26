import { NewsItem, NewsSentiment } from '@/types/news'
import { cache, generateCacheKey, CACHE_TTL } from '@/lib/cache'
import { RSSProvider } from './rss-provider'

export interface NewsProvider {
  getNews(options?: { pair?: string; limit?: number; hours?: number }): Promise<NewsItem[]>
}

class NewsService {
  private providers: NewsProvider[]

  constructor() {
    this.providers = [
      new RSSProvider(),
    ]
  }

  async getNews(options: { pair?: string; limit?: number; hours?: number } = {}): Promise<NewsItem[]> {
    const { pair, limit = 50, hours = 24 } = options
    const cacheKey = generateCacheKey.news(pair, hours)
    const cached = cache.get<NewsItem[]>(cacheKey)
    
    if (cached) {
      return cached.slice(0, limit)
    }

    const allNews: NewsItem[] = []

    // Collect news from all providers
    for (const provider of this.providers) {
      try {
        const news = await provider.getNews({ pair, limit: limit * 2, hours })
        allNews.push(...news)
      } catch (error) {
        console.error('News provider error:', error)
        continue
      }
    }

    // Remove duplicates and sort by date
    const uniqueNews = this.deduplicateNews(allNews)
    const sortedNews = uniqueNews.sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )

    // Filter by time range
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000)
    const recentNews = sortedNews.filter(item => 
      new Date(item.publishedAt) > cutoffTime
    )

    cache.set(cacheKey, recentNews, CACHE_TTL.NEWS)
    return recentNews.slice(0, limit)
  }

  private deduplicateNews(news: NewsItem[]): NewsItem[] {
    const seen = new Set<string>()
    const unique: NewsItem[] = []

    for (const item of news) {
      // Create a key based on title similarity and URL
      const titleKey = this.normalizeTitle(item.title)
      const urlKey = item.url.toLowerCase()
      
      const key = `${titleKey}:${urlKey}`
      
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(item)
      }
    }

    return unique
  }

  private normalizeTitle(title: string): string {
    // Remove common words and normalize for deduplication
    return title
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\b(the|a|an|and|or|but|in|on|at|to|for|of|with|by)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  // Simple sentiment analysis
  analyzeSentiment(text: string): NewsSentiment {
    const positiveWords = [
      'gain', 'rise', 'up', 'high', 'strong', 'positive', 'bull', 'bullish',
      'growth', 'increase', 'surge', 'rally', 'advance', 'boost', 'optimistic'
    ]
    
    const negativeWords = [
      'fall', 'drop', 'down', 'low', 'weak', 'negative', 'bear', 'bearish',
      'decline', 'decrease', 'crash', 'plunge', 'retreat', 'slide', 'pessimistic'
    ]

    const lowerText = text.toLowerCase()
    const words = lowerText.split(/\W+/)
    
    let positiveScore = 0
    let negativeScore = 0

    words.forEach(word => {
      if (positiveWords.includes(word)) positiveScore++
      if (negativeWords.includes(word)) negativeScore++
    })

    const totalScore = positiveScore + negativeScore
    if (totalScore === 0) return { label: 'neutral', score: 0 }

    const netScore = (positiveScore - negativeScore) / totalScore
    
    if (netScore > 0.2) return { label: 'positive', score: netScore }
    if (netScore < -0.2) return { label: 'negative', score: netScore }
    return { label: 'neutral', score: netScore }
  }
}

export const newsService = new NewsService()