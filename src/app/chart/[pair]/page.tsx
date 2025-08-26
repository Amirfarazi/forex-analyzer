'use client'

import { useParams } from 'next/navigation'
import TradingChart from '@/components/TradingChart'
import PriceDisplay from '@/components/PriceDisplay'
import AnalysisSection from '@/components/AnalysisSection'
import RiskWarning from '@/components/RiskWarning'

export default function ChartPage() {
  const params = useParams()
  const pair = params.pair as string

  if (!pair) {
    return <div>جفت ارز نامعتبر</div>
  }

  return (
    <main className="container mx-auto px-4 py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            تحلیل {pair.replace('-', '/')}
          </h1>
          <a href="/dashboard" className="text-blue-600 hover:underline">
            ← بازگشت به انتخاب جفت ارز
          </a>
        </div>

        <RiskWarning />

        <PriceDisplay pair={pair} />
        
        <TradingChart pair={pair} />
        
        <AnalysisSection pair={pair} />
      </div>
    </main>
  )
}