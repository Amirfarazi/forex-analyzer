'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loading } from '@/components/ui/loading'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Brain, RefreshCw, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { AnalysisResult, TimeFrameAnalysis } from '@/types/analysis'

interface AnalysisSectionProps {
  pair: string
}

export default function AnalysisSection({ pair }: AnalysisSectionProps) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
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
        setAnalysis(data)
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

  const getPositionIcon = (position: string) => {
    switch (position) {
      case 'long':
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'short':
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <Minus className="h-4 w-4 text-gray-600" />
    }
  }

  const getPositionLabel = (position: string) => {
    switch (position) {
      case 'long':
        return 'خرید (Long)'
      case 'short':
        return 'فروش (Short)'
      default:
        return 'بدون موضع (Neutral)'
    }
  }

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'long':
        return 'success'
      case 'short':
        return 'destructive'
      default:
        return 'secondary'
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 70) return 'text-green-600'
    if (confidence >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const renderTimeFrameAnalysis = (tfAnalysis: TimeFrameAnalysis, timeframe: string) => {
    const timeframeLabels: Record<string, string> = {
      '5m': '5 دقیقه',
      '15m': '15 دقیقه',
      '30m': '30 دقیقه',
      '1h': '1 ساعت'
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">پیشنهاد معاملاتی</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">موضع:</span>
                  <Badge variant={getPositionColor(tfAnalysis.position)} className="flex items-center gap-1">
                    {getPositionIcon(tfAnalysis.position)}
                    {getPositionLabel(tfAnalysis.position)}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">درصد اعتماد:</span>
                  <span className={`font-semibold ${getConfidenceColor(tfAnalysis.confidence)}`}>
                    {tfAnalysis.confidence}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">نسبت ریسک به ریوارد:</span>
                  <span className="font-semibold">{tfAnalysis.rr_ratio}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">سطوح قیمتی</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">محدوده ورود:</span>
                  <span className="font-mono text-sm">{tfAnalysis.entry_zone}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">حد ضرر:</span>
                  <span className="font-mono text-sm text-red-600">{tfAnalysis.stop_loss}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">حد سود:</span>
                  <span className="font-mono text-sm text-green-600">{tfAnalysis.take_profit}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">دلایل تحلیل</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {tfAnalysis.reasoning.map((reason, index) => (
                <li key={index} className="text-sm flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {tfAnalysis.cautions.length > 0 && (
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <strong>نکات احتیاط:</strong>
                <ul className="space-y-1 mt-2">
                  {tfAnalysis.cautions.map((caution, index) => (
                    <li key={index} className="text-sm">• {caution}</li>
                  ))}
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>تذکر مهم:</strong> {tfAnalysis.disclaimer}
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            تحلیل عمیق
          </CardTitle>
          
          <Button 
            onClick={handleAnalyze}
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loading size="sm" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {analysis ? 'به‌روزرسانی تحلیل' : 'تحلیل کن'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>هشدار ریسک:</strong> معاملات فارکس حاوی ریسک بالا است و ممکن است منجر به از دست دادن کل سرمایه شود. 
              این تحلیل‌ها صرفاً جنبه آموزشی دارند و نباید به عنوان توصیه سرمایه‌گذاری تلقی شوند.
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {analysis && (
            <div className="space-y-4">
              <div className="text-sm text-gray-500 text-center">
                تحلیل انجام شده در: {new Date(analysis.generated_at).toLocaleString('fa-IR')}
              </div>

              <Tabs defaultValue="5m" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="5m">5 دقیقه</TabsTrigger>
                  <TabsTrigger value="15m">15 دقیقه</TabsTrigger>
                  <TabsTrigger value="30m">30 دقیقه</TabsTrigger>
                  <TabsTrigger value="1h">1 ساعت</TabsTrigger>
                </TabsList>
                
                {Object.entries(analysis.timeframes).map(([timeframe, tfAnalysis]) => (
                  <TabsContent key={timeframe} value={timeframe}>
                    {renderTimeFrameAnalysis(tfAnalysis, timeframe)}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}

          {!analysis && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">
                برای دریافت تحلیل عمیق با استفاده از هوش مصنوعی، روی دکمه "تحلیل کن" کلیک کنید
              </p>
              <div className="text-sm text-gray-400 space-y-1">
                <p>• تحلیل تکنیکال روی چندین تایم‌فریم</p>
                <p>• بررسی اخبار و احساسات بازار</p>
                <p>• ارائه سناریوهای معاملاتی با مدیریت ریسک</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}