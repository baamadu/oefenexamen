import 'server-only'
import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'

/** ===== CONFIG ===== */
const secret = process.env.SESSION_SECRET
if (!secret) throw new Error('SESSION_SECRET missing')

const key = new TextEncoder().encode(secret)

/** ===== TYPES ===== */
export type SessionPayload = {
  userId: string
}

/** ===== CREATE JWT ===== */
export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key)
}

/** ===== VERIFY JWT ===== */
export async function decrypt(session?: string) {
  if (!session) return null

  try {
    const { payload } = await jwtVerify(session, key, {
      algorithms: ['HS256'],
    })

    return payload as SessionPayload
  } catch {
    return null
  }
}

/** ===== CREATE SESSION COOKIE ===== */
export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  const token = await encrypt({ userId })
  const cookieStore = await cookies()

  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

/** ===== GET SESSION ===== */
export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  return await decrypt(token)
}

/** ===== DELETE SESSION (LOGOUT) ===== */
export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}