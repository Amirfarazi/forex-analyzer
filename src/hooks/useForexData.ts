'use client'

import { useState, useEffect } from 'react'
import { CandleData, TimeFrame } from '@/types/forex'

export function useForexData(pair: string, interval: TimeFrame) {
  const [data, setData] = useState<CandleData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    const fetchData = async () => {
      if (!mounted) return
      
      setLoading(true)
      setError('')

      try {
        const response = await fetch(`/api/forex/candles?pair=${pair}&interval=${interval}`)
        const result = await response.json()

        if (!mounted) return

        if (response.ok) {
          setData(result.candles)
        } else {
          setError(result.error || 'خطا در دریافت داده‌ها')
        }
      } catch (error) {
        if (!mounted) return
        setError('خطا در اتصال به سرور')
        console.error('Forex data error:', error)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    fetchData()

    return () => {
      mounted = false
    }
  }, [pair, interval])

  return { data, loading, error }
}