import Bottleneck from 'bottleneck'

// Rate limiters for different services
export const alphaVantageRateLimit = new Bottleneck({
  minTime: 12000, // 12 seconds between requests (5 requests per minute)
  maxConcurrent: 1,
})

export const finnhubRateLimit = new Bottleneck({
  minTime: 1000, // 1 second between requests (60 requests per minute)
  maxConcurrent: 1,
})

export const newsApiRateLimit = new Bottleneck({
  minTime: 60000, // 1 minute between requests
  maxConcurrent: 1,
})

export const openaiRateLimit = new Bottleneck({
  minTime: 2000, // 2 seconds between requests
  maxConcurrent: 1,
})

// IP-based rate limiting for API endpoints
const ipLimiters = new Map<string, Bottleneck>()

export function getIpRateLimit(ip: string, requestsPerMinute: number = 60): Bottleneck {
  if (!ipLimiters.has(ip)) {
    ipLimiters.set(ip, new Bottleneck({
      minTime: Math.floor(60000 / requestsPerMinute),
      maxConcurrent: 1,
    }))
  }
  return ipLimiters.get(ip)!
}

// Clean up old limiters periodically
setInterval(() => {
  const now = Date.now()
  const TTL = 5 * 60 * 1000 // 5 minutes

  for (const [ip, limiter] of ipLimiters.entries()) {
    if (now - limiter.empty() > TTL) {
      ipLimiters.delete(ip)
    }
  }
}, 60000) // Run every minute