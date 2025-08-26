import OpenAI from 'openai'
import { AnalysisResult } from '@/types/analysis'
import { getAnalysisPrompt } from './analysis-prompt'
import { openaiRateLimit } from '@/lib/rate-limiter'

export class OpenAIAnalyzer {
  private openai: OpenAI

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey,
    })
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'user', content: 'Test connection. Respond with "OK".' }
        ],
        max_tokens: 10,
        temperature: 0,
      })

      return response.choices[0]?.message?.content?.includes('OK') || false
    } catch (error) {
      console.error('OpenAI connection test failed:', error)
      return false
    }
  }

  async analyzeForex(analysisData: {
    pair: string
    technical: any
    price_context: any
    news_summary: any
    risk_note: string
  }): Promise<AnalysisResult> {
    return openaiRateLimit.schedule(async () => {
      try {
        const prompt = getAnalysisPrompt()
        
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: prompt },
            { 
              role: 'user', 
              content: JSON.stringify(analysisData, null, 2)
            }
          ],
          max_tokens: 2000,
          temperature: 0.3,
          response_format: { type: 'json_object' }
        })

        const content = response.choices[0]?.message?.content
        if (!content) {
          throw new Error('No response from OpenAI')
        }

        const result = JSON.parse(content) as AnalysisResult
        
        // Validate the response structure
        this.validateAnalysisResult(result)
        
        return result

      } catch (error) {
        console.error('OpenAI analysis error:', error)
        
        if (error instanceof SyntaxError) {
          throw new Error('پاسخ نامعتبر از هوش مصنوعی دریافت شد')
        }
        
        if (error.status === 429) {
          throw new Error('محدودیت نرخ درخواست. لطفاً کمی صبر کنید')
        }
        
        if (error.status === 401) {
          throw new Error('کلید API نامعتبر است')
        }
        
        throw new Error('خطا در تحلیل هوش مصنوعی')
      }
    })
  }

  private validateAnalysisResult(result: any): void {
    const requiredFields = ['pair', 'generated_at', 'timeframes']
    const timeframes = ['5m', '15m', '30m', '1h']
    
    for (const field of requiredFields) {
      if (!result[field]) {
        throw new Error(`Missing required field: ${field}`)
      }
    }

    for (const tf of timeframes) {
      if (!result.timeframes[tf]) {
        throw new Error(`Missing timeframe: ${tf}`)
      }
      
      const analysis = result.timeframes[tf]
      const requiredTfFields = [
        'position', 'entry_zone', 'stop_loss', 'take_profit',
        'rr_ratio', 'confidence', 'reasoning', 'cautions', 'disclaimer'
      ]
      
      for (const field of requiredTfFields) {
        if (analysis[field] === undefined) {
          throw new Error(`Missing field in ${tf}: ${field}`)
        }
      }

      // Validate position
      if (!['long', 'short', 'neutral'].includes(analysis.position)) {
        throw new Error(`Invalid position in ${tf}: ${analysis.position}`)
      }

      // Validate confidence range
      if (analysis.confidence < 0 || analysis.confidence > 100) {
        throw new Error(`Invalid confidence in ${tf}: ${analysis.confidence}`)
      }

      // Validate arrays
      if (!Array.isArray(analysis.reasoning) || !Array.isArray(analysis.cautions)) {
        throw new Error(`Invalid array fields in ${tf}`)
      }
    }
  }
}