import 'server-only'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { cookies } from 'next/headers'

/* ---------- Environment ---------- */

export async function env() {
  return (await getCloudflareContext({ async: true })).env as CloudflareEnv
}

export async function db() {
  return (await env()).DB
}

/* ---------- HTTP helpers ---------- */

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** Wraps a route handler so thrown HttpErrors become JSON responses. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args)
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status)
      console.error(err)
      return json({ error: 'Something went wrong. Please try again.' }, 500)
    }
  }
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T
  } catch {
    throw new HttpError(400, 'Invalid request body.')
  }
}

export function str(v: unknown, max = 200) {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replaceAll('-', '').slice(0, 16)}`
}

export function token(len = 10) {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(len))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

/* ---------- Passwords (PBKDF2-SHA256) ---------- */

const enc = new TextEncoder()
const toHex = (buf: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex: string) => new Uint8Array(hex.match(/.{2}/g)!.map((h) => parseInt(h, 16)))

async function pbkdf2(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100_000 }, key, 256)
  return toHex(bits)
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return { hash: await pbkdf2(password, salt), salt: toHex(salt) }
}

export async function verifyPassword(password: string, hash: string, salt: string) {
  const candidate = await pbkdf2(password, fromHex(salt))
  if (candidate.length !== hash.length) return false
  let diff = 0
  for (let i = 0; i < hash.length; i++) diff |= candidate.charCodeAt(i) ^ hash.charCodeAt(i)
  return diff === 0
}

async function sha256(value: string) {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(value)))
}

/* ---------- Sessions ---------- */

const COOKIE = 'scripta_session'
const SESSION_DAYS = 30

export type AuthUser = {
  id: string
  orgId: string
  orgName: string
  name: string
  email: string
  phone: string
  city: string
  role: string
  avatarUrl: string
  sessionCreatedAt: string
}

export async function createSession(userId: string) {
  const raw = toHex(crypto.getRandomValues(new Uint8Array(32)))
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000)
  await (await db())
    .prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(await sha256(raw), userId, expires.toISOString())
    .run()
  const jar = await cookies()
  jar.set(COOKIE, raw, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires })
}

export async function destroySession() {
  const jar = await cookies()
  const raw = jar.get(COOKIE)?.value
  if (raw) await (await db()).prepare('DELETE FROM sessions WHERE id = ?').bind(await sha256(raw)).run()
  jar.delete(COOKIE)
}

export async function currentUser(): Promise<AuthUser | null> {
  const raw = (await cookies()).get(COOKIE)?.value
  if (!raw) return null
  const row = await (await db())
    .prepare(
      `SELECT u.id, u.org_id, o.name AS org_name, u.name, u.email, u.phone, u.city, u.role, u.avatar_url, s.created_at AS session_created_at
       FROM sessions s JOIN users u ON u.id = s.user_id JOIN orgs o ON o.id = u.org_id
       WHERE s.id = ? AND s.expires_at > ?`,
    )
    .bind(await sha256(raw), new Date().toISOString())
    .first<Record<string, string>>()
  if (!row) return null
  return {
    id: row.id, orgId: row.org_id, orgName: row.org_name, name: row.name, email: row.email,
    phone: row.phone, city: row.city, role: row.role, avatarUrl: row.avatar_url, sessionCreatedAt: row.session_created_at,
  }
}

export async function requireUser() {
  const user = await currentUser()
  if (!user) throw new HttpError(401, 'Please sign in.')
  return user
}

/* ---------- Row mappers (DB → API shape used by the UI) ---------- */

export function mapRep(r: Record<string, unknown>, count = 0) {
  return {
    id: r.id, name: r.name, phone: r.phone, region: r.region, token: r.token,
    active: Boolean(r.active), createdAt: String(r.created_at).slice(0, 10), submissions: count,
  }
}

export function mapSubmission(r: Record<string, unknown>) {
  return {
    id: r.id, doctor: r.doctor, degree: r.degree, specialization: r.specialization, registration: r.registration,
    clinic: r.clinic, address: r.address, city: r.city, state: r.state, pin: r.pin, phone: r.phone,
    timings: r.timings, design: r.design, pads: r.pads, sheetsPerPad: r.sheets_per_pad, filesQty: Number(r.files_qty ?? 0), paperSize: r.paper_size ?? 'A4',
    logo: r.has_logo ? `/api/submissions/${r.id}/logo` : undefined, instructions: r.instructions,
    mrId: r.rep_id, mrName: r.rep_name, status: r.status, date: String(r.created_at).slice(0, 10),
    letterheadFile: r.file_name ?? undefined, fileUrl: r.file_key ? `/api/files/${r.id}` : undefined,
  }
}
