'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loading } from '@/components/ui/loading'
import { AlertTriangle, Key, CheckCircle } from 'lucide-react'

export default function OpenAIKeyForm() {
  const [apiKey, setApiKey] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!apiKey.trim()) {
      setError('لطفاً کلید API را وارد کنید')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/set-openai-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => {
          router.push('/dashboard')
        }, 1500)
      } else {
        setError(data.error || 'خطا در اتصال به OpenAI')
      }
    } catch (error) {
      setError('خطا در ارسال درخواست')
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
            <h3 className="text-lg font-semibold text-green-800">
              اتصال با موفقیت برقرار شد
            </h3>
            <p className="text-sm text-gray-600">
              در حال انتقال به صفحه انتخاب جفت ارز...
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          اتصال به هوش مصنوعی
        </CardTitle>
        <CardDescription>
          برای استفاده از تحلیل‌های هوشمند، کلید API اوپن‌ای‌آی خود را وارد کنید
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium mb-2">
              کلید API اوپن‌ای‌آی
            </label>
            <Input
              id="apiKey"
              type="password"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              disabled={isLoading}
              className="font-mono text-left"
              dir="ltr"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading || !apiKey.trim()}
          >
            {isLoading ? (
              <Loading size="sm" text="در حال تست اتصال..." />
            ) : (
              'تست اتصال'
            )}
          </Button>

          <div className="text-xs text-gray-500 text-center space-y-1">
            <p>کلید شما به صورت امن رمزنگاری و ذخیره می‌شود</p>
            <p>این ابزار برای مقاصد آموزشی طراحی شده است</p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}