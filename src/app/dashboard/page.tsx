import PairSelector from '@/components/PairSelector'
import RiskWarning from '@/components/RiskWarning'

export default function Dashboard() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            انتخاب جفت ارز
          </h1>
          <p className="text-gray-600">
            یک جفت ارز را برای تحلیل انتخاب کنید
          </p>
        </div>
        
        <RiskWarning />
        
        <div className="mt-6">
          <PairSelector />
        </div>
      </div>
    </main>
  )
}