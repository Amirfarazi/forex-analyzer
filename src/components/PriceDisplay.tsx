'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react'
import { RealtimePrice } from '@/types/forex'
import { useRealTimePrice } from '@/hooks/useRealTimePrice'

interface PriceDisplayProps {
  pair: string
}

export default function PriceDisplay({ pair }: PriceDisplayProps) {
  const { price, loading, error, lastUpdate } = useRealTimePrice(pair)

  const formatPrice = (value: number) => {
    return value.toFixed(5)
  }

  const formatChange = (value: number) => {
    const sign = value >= 0 ? '+' : ''
    return `${sign}${value.toFixed(5)}`
  }

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : ''
    return `${sign}${value.toFixed(2)}%`
  }

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600'
    if (change < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const getPriceChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4" />
    if (change < 0) return <TrendingDown className="h-4 w-4" />
    return <Minus className="h-4 w-4" />
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!price) {
    return null
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">قیمت فعلی</div>
            <div className="text-2xl font-bold">
              {formatPrice(price.current)}
            </div>
          </div>

          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">تغییر قیمت</div>
            <div className={`text-xl font-semibold flex items-center justify-center gap-1 ${getPriceChangeColor(price.change)}`}>
              {getPriceChangeIcon(price.change)}
              {formatChange(price.change)}
            </div>
          </div>

          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">تغییر درصدی</div>
            <div className={`text-xl font-semibold ${getPriceChangeColor(price.changePercent)}`}>
              {formatPercentage(price.changePercent)}
            </div>
          </div>

          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">وضعیت</div>
            <Badge 
              variant={
                price.change > 0 ? 'success' :
                price.change < 0 ? 'destructive' : 'secondary'
              }
              className="text-sm"
            >
              {price.change > 0 ? 'صعودی' :
               price.change < 0 ? 'نزولی' : 'بدون تغییر'}
            </Badge>
          </div>
        </div>

        {lastUpdate && (
          <div className="text-center mt-4 text-xs text-gray-500">
            آخرین به‌روزرسانی: {new Date(lastUpdate).toLocaleString('fa-IR')}
          </div>
        )}
      </CardContent>
    </Card>
  )
}