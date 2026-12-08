'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, LogIn } from 'lucide-react'
import { PRODUCT_NAME, VENDOR_NAME } from '@/lib/letterhead-data'
import { login, signup, useMe } from '@/lib/store'
import { BrandMark } from '@/components/letterhead-ui'

export function LoginPage({ initialMode = 'login' }: { initialMode?: 'login' | 'signup' }) {
  const router = useRouter()
  const [me, ready] = useMe()
  const [mode, setMode] = useState(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isSignup = mode === 'signup'

  useEffect(() => {
    if (ready && me) router.replace('/dashboard')
  }, [ready, me, router])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const v = new FormData(event.currentTarget)
    const get = (k: string) => String(v.get(k) ?? '').trim()
    setBusy(true)
    setError('')
    try {
      if (isSignup) await signup({ orgName: get('orgName'), name: get('name'), email: get('email'), password: String(v.get('password')) })
      else await login(get('email'), String(v.get('password')))
      router.replace('/dashboard')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
      setBusy(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <a className="login-brand" href="/"><BrandMark /></a>
        <h1>{isSignup ? 'Create your workspace' : 'Welcome back'}</h1>
        <p className="login-sub">{isSignup ? 'Start collecting doctor details from your MRs in minutes.' : `Sign in to manage MR links and doctor submissions.`}</p>
        <form onSubmit={submit} className="login-form">
          {isSignup && (
            <>
              <label className="mr-field">
                <span className="mr-label">Company name</span>
                <span className="mr-input-plain"><input name="orgName" required autoComplete="organization" placeholder="e.g. Asterion Pharma" /></span>
              </label>
              <label className="mr-field">
                <span className="mr-label">Your name</span>
                <span className="mr-input-plain"><input name="name" required autoComplete="name" placeholder="Full name" /></span>
              </label>
            </>
          )}
          <label className="mr-field">
            <span className="mr-label">Work email</span>
            <span className="mr-input-plain"><input name="email" type="email" required autoComplete="email" placeholder="you@company.com" /></span>
          </label>
          <label className="mr-field">
            <span className="mr-label">Password</span>
            <span className="mr-input-group">
              <input name="password" type={showPassword ? 'text' : 'password'} required minLength={isSignup ? 8 : undefined} autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder={isSignup ? 'At least 8 characters' : '••••••••'} />
              <button type="button" className="login-eye" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </span>
          </label>
          {error && <small className="mr-error" role="alert">{error}</small>}
          <button className="mr-primary" type="submit" disabled={busy}>
            {isSignup ? <>Create workspace <ArrowRight aria-hidden="true" /></> : <><LogIn aria-hidden="true" /> {busy ? 'Signing in…' : 'Sign in'}</>}
          </button>
        </form>
        <p className="login-switch">
          {isSignup ? 'Already have an account?' : `New to ${PRODUCT_NAME}?`}{' '}
          <button type="button" onClick={() => { setMode(isSignup ? 'login' : 'signup'); setError('') }}>{isSignup ? 'Sign in' : 'Create a free workspace'}</button>
        </p>
        <p className="login-foot">{PRODUCT_NAME} by {VENDOR_NAME}</p>
      </section>
    </main>
  )
}
