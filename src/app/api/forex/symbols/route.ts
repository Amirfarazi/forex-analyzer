import { NextResponse } from 'next/server'
import { forexDataService } from '@/lib/forex-data'

export async function GET() {
  try {
    const pairs = await forexDataService.getSymbols()
    
    return NextResponse.json({
      pairs,
      total: pairs.length,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Symbols API error:', error)
    
    return NextResponse.json(
      { error: 'خطا در دریافت لیست جفت ارزها' },
      { status: 500 }
    )
  }
}