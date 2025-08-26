import { NextResponse } from 'next/server'
import { clearSession } from '@/lib/session'

export async function POST() {
  try {
    await clearSession()
    
    return NextResponse.json({
      success: true,
      message: 'جلسه با موفقیت پاک شد'
    })
  } catch (error) {
    console.error('Session clear error:', error)
    
    return NextResponse.json(
      { error: 'خطا در پاکسازی جلسه' },
      { status: 500 }
    )
  }
}