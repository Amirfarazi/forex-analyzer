export interface NewsSentiment {
  label: 'positive' | 'negative' | 'neutral'
  score: number
}

export interface NewsItem {
  title: string
  url: string
  source: string
  publishedAt: string
  description?: string
  sentiment: NewsSentiment
}

export interface NewsAnalysis {
  summary: string
  sentiment: NewsSentiment
  keyPoints: string[]
  totalArticles: number
  timeRange: string
}