'use client'

import { useState } from 'react'
import { AnalysisResult } from '@/types/analysis'

export function useAnalysis() {
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async (pair: string) => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pair }),
      })

      const data = await response.json()

      if (response.ok) {
        setResult(data)
      } else {
        setError(data.error || 'خطا در تحلیل')
      }
    } catch (error) {
      setError('خطا در ارسال درخواست تحلیل')
      console.error('Analysis error:', error)
    } finally {
      setLoading(false)
    }
  }

  const clearResult = () => {
    setResult(null)
    setError('')
  }

  return {
    result,
    loading,
    error,
    analyze,
    clearResult
  }
}