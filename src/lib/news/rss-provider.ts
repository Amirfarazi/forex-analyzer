import Parser from 'rss-parser'
import { NewsItem } from '@/types/news'
import { NewsProvider } from './index'
import { RSS_FEEDS } from '@/constants/rss-feeds'

export class RSSProvider implements NewsProvider {
  private parser: Parser

  constructor() {
    this.parser = new Parser({
      timeout: 10000,
      headers: {
        'User-Agent': 'ForexAnalyzer/1.0'
      }
    })
  }

  async getNews(options: { pair?: string; limit?: number; hours?: number } = {}): Promise<NewsItem[]> {
    const { limit = 100, hours = 24 } = options
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000)
    
    const allNews: NewsItem[] = []
    const promises = RSS_FEEDS.map(feed => this.fetchFeed(feed.url, feed.source))

    // Fetch all feeds in parallel but continue on individual failures
    const results = await Promise.allSettled(promises)
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        allNews.push(...result.value)
      } else {
        console.error(`RSS feed failed (${RSS_FEEDS[index].source}):`, result.reason)
      }
    })

    // Filter by time and limit
    const recentNews = allNews
      .filter(item => new Date(item.publishedAt) > cutoffTime)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, limit)

    return recentNews
  }

  private async fetchFeed(url: string, source: string): Promise<NewsItem[]> {
    try {
      const feed = await this.parser.parseURL(url)
      
      return (feed.items || []).map(item => ({
        title: item.title || 'No title',
        url: item.link || '',
        source,
        publishedAt: item.pubDate || new Date().toISOString(),
        description: this.extractDescription(item),
        sentiment: { label: 'neutral', score: 0 } // Will be analyzed later if needed
      })).filter(item => item.url && item.title)
      
    } catch (error) {
      console.error(`Error fetching RSS feed ${url}:`, error)
      return []
    }
  }

  private extractDescription(item: any): string {
    // Try different fields for description
    const description = item.contentSnippet || 
                      item.content || 
                      item.summary || 
                      item.description || 
                      ''
    
    // Clean HTML and limit length
    return description
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
      .slice(0, 500) // Limit to 500 characters
  }
}