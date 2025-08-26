'use client'

import { useState, useEffect } from 'react'
import { RealtimePrice } from '@/types/forex'

export function useRealTimePrice(pair: string) {
  const [price, setPrice] = useState<RealtimePrice | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdate, setLastUpdate] = useState<string | null>(null)

  useEffect(() => {
    let interval: NodeJS.Timeout
    
    const fetchPrice = async () => {
      try {
        const response = await fetch(`/api/forex/price?pair=${pair}`)
        const data = await response.json()

        if (response.ok) {
          setPrice(data.price)
          setLastUpdate(new Date().toISOString())
          setError('')
        } else {
          setError(data.error || 'خطا در دریافت قیمت')
        }
      } catch (error) {
        setError('خطا در اتصال به سرور')
        console.error('Price fetch error:', error)
      } finally {
        setLoading(false)
      }
    }

    // Initial fetch
    fetchPrice()

    // Set up polling every 3 seconds
    interval = setInterval(fetchPrice, 3000)

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [pair])

  return { price, loading, error, lastUpdate }
}