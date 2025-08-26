import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'

export interface SessionData {
  openaiApiKey?: string
  userId?: string
  createdAt?: number
}

const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'forex-analyzer-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'strict' as const,
  },
}

export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions)
}

export async function setOpenAIKey(apiKey: string) {
  const session = await getSession()
  session.openaiApiKey = apiKey
  session.createdAt = Date.now()
  await session.save()
}

export async function getOpenAIKey(): Promise<string | null> {
  const session = await getSession()
  return session.openaiApiKey || null
}

export async function clearSession() {
  const session = await getSession()
  session.destroy()
}