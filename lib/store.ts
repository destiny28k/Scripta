'use client'

// Client data layer: talks to the Scripta API (Cloudflare Workers + D1 + R2).
import { useCallback, useEffect, useState } from 'react'
import type { DoctorSubmission, MedicalRep, SubmissionStatus } from '@/lib/letterhead-data'

const EVENT = 'scripta-data-change'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: init?.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json', ...init.headers } : init?.headers,
  })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new ApiError(res.status, data.error || 'Something went wrong. Please try again.')
  return data as T
}

const send = (url: string, method: string, body?: unknown) =>
  request<Record<string, unknown>>(url, { method, body: body === undefined ? undefined : JSON.stringify(body) })

function changed() {
  window.dispatchEvent(new Event(EVENT))
}

/** Fetches `url`, re-fetching whenever data changes. Returns [data, ready, error]. */
function useApi<T>(url: string | null, pick: (d: Record<string, unknown>) => T, fallback: T) {
  const [state, setState] = useState<{ data: T; ready: boolean; error: ApiError | null }>({ data: fallback, ready: false, error: null })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    if (!url) return
    try {
      const d = await request<Record<string, unknown>>(url)
      setState({ data: pick(d), ready: true, error: null })
    } catch (e) {
      setState((s) => ({ ...s, ready: true, error: e instanceof ApiError ? e : new ApiError(0, 'Network error') }))
    }
  }, [url])
  useEffect(() => {
    load()
    window.addEventListener(EVENT, load)
    return () => window.removeEventListener(EVENT, load)
  }, [load])
  return [state.data, state.ready, state.error] as const
}

/* ---------- Auth & profile ---------- */

export type Me = {
  id: string
  orgId: string
  orgName: string
  name: string
  email: string
  phone: string
  city: string
  role: string
  sessionCreatedAt: string
}

export const useMe = () => useApi<Me | null>('/api/me', (d) => d.user as Me, null)

export async function login(email: string, password: string) {
  await send('/api/auth/login', 'POST', { email, password })
}

export async function signup(input: { orgName: string; name: string; email: string; password: string }) {
  await send('/api/auth/signup', 'POST', input)
}

export async function logout() {
  await send('/api/auth/logout', 'POST')
}

export async function updateProfile(input: { name: string; email: string; phone: string; city: string; orgName?: string }) {
  await send('/api/me', 'PATCH', input)
  changed()
}

export async function changePassword(currentPassword: string, newPassword: string) {
  await send('/api/me', 'PATCH', { currentPassword, newPassword })
}

/* ---------- Medical reps ---------- */

export const useReps = () => useApi<MedicalRep[]>('/api/reps', (d) => d.reps as MedicalRep[], [])

export async function createRep(input: { name: string; phone: string; region: string }) {
  await send('/api/reps', 'POST', input)
  changed()
}

export async function updateRep(id: string, patch: { active?: boolean; resetLink?: true; name?: string; phone?: string; region?: string }) {
  await send(`/api/reps/${id}`, 'PATCH', patch)
  changed()
}

export async function deleteRep(id: string) {
  await send(`/api/reps/${id}`, 'DELETE')
  changed()
}

/* ---------- Submissions ---------- */

export const useSubmissions = () => useApi<DoctorSubmission[]>('/api/submissions', (d) => d.submissions as DoctorSubmission[], [])

export async function setSubmissionStatus(id: string, status: SubmissionStatus) {
  await send(`/api/submissions/${id}`, 'PATCH', { status })
  changed()
}

export async function deleteSubmission(id: string) {
  await send(`/api/submissions/${id}`, 'DELETE')
  changed()
}

/* ---------- Public MR link ---------- */

export type PublicLink =
  | { status: 'active'; rep: { name: string }; orgName: string; submissions: Pick<DoctorSubmission, 'id' | 'doctor' | 'clinic' | 'city' | 'date'>[] }
  | { status: 'disabled'; orgName: string }
  | { status: 'invalid' }

export function usePublicLink(token: string) {
  const [data, ready, error] = useApi<PublicLink | null>(`/api/public/${encodeURIComponent(token)}`, (d) => d as unknown as PublicLink, null)
  const link: PublicLink | null = error?.status === 404 ? { status: 'invalid' } : data
  return [link, ready, error && error.status !== 404 ? error : null] as const
}

export async function submitDoctor(token: string, form: FormData) {
  const res = await request<{ ok: true; id: string; doctor: string }>(`/api/public/${encodeURIComponent(token)}/submit`, { method: 'POST', body: form })
  changed()
  return res
}

/* ---------- Formatting ---------- */

export function formatDate(iso: string) {
  return new Date(iso.slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function initials(name: string) {
  return name.replace(/^Dr\.?\s*/i, '').split(' ').filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}
