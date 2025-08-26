import OpenAIKeyForm from '@/components/OpenAIKeyForm'
import RiskWarning from '@/components/RiskWarning'

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            تحلیل‌گر فارکس
          </h1>
          <p className="text-gray-600">
            تحلیل هوشمند بازار فارکس با استفاده از هوش مصنوعی
          </p>
        </div>
        
        <RiskWarning />
        
        <div className="mt-6">
          <OpenAIKeyForm />
        </div>
      </div>
    </main>
  )
}