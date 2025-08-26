import { z } from 'zod'

export const openaiKeySchema = z.object({
  apiKey: z.string()
    .min(1, 'کلید API الزامی است')
    .regex(/^sk-[a-zA-Z0-9]{32,}$/, 'فرمت کلید OpenAI نامعتبر است')
})

export const forexPairSchema = z.object({
  pair: z.string()
    .min(1, 'نماد جفت ارز الزامی است')
    .regex(/^[A-Z]{3}[-\/][A-Z]{3}$/, 'فرمت جفت ارز نامعتبر است')
})

export const timeframeSchema = z.enum(['1m', '5m', '15m', '30m', '1h', '4h', '1d'])

export const candleRequestSchema = z.object({
  pair: z.string().min(1),
  interval: timeframeSchema
})

export const analysisRequestSchema = z.object({
  pair: z.string().min(1),
  timeframes: z.array(timeframeSchema).optional()
})

export const newsRequestSchema = z.object({
  pair: z.string().optional(),
  limit: z.number().min(1).max(100).optional().default(50),
  hours: z.number().min(1).max(168).optional().default(24)
})

export function validateOpenAIKey(apiKey: string): boolean {
  try {
    openaiKeySchema.parse({ apiKey })
    return true
  } catch {
    return false
  }
}

export function validateForexPair(pair: string): boolean {
  try {
    forexPairSchema.parse({ pair })
    return true
  } catch {
    return false
  }
}

export function sanitizeAndValidateInput<T>(
  schema: z.ZodSchema<T>,
  input: unknown
): T | null {
  try {
    return schema.parse(input)
  } catch (error) {
    console.error('Validation error:', error)
    return null
  }
}