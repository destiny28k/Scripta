'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { PRODUCT_NAME, VENDOR_NAME } from '@/lib/letterhead-data'
import { useMe } from '@/lib/store'
import { Letterhead } from '@/components/letterhead-designs'

const ERRORS: Record<string, string> = {
  cancelled: 'Sign-in was cancelled. You can try again whenever you’re ready.',
  expired: 'That sign-in link expired. Please try again.',
  google: 'We couldn’t complete sign-in with Google. Please try again.',
  not_configured: 'Google sign-in isn’t available right now. Please contact support.',
}

const sample = {
  doctor: 'Dr. Rahul Iyer', degree: 'MBBS, MS (Ortho)', specialization: 'Orthopaedics', registration: 'MH-2011-04412',
  clinic: 'Iyer Bone & Joint Care', address: '4th Floor, Lotus Plaza, Linking Road', city: 'Mumbai', state: 'Maharashtra', pin: '400050',
  phone: '+91 98200 11223', timings: 'Mon–Sat · 11 AM – 2 PM, 6 – 9 PM',
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" width="20" height="20">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [me, ready] = useMe()
  const error = ERRORS[params.get('error') ?? '']

  useEffect(() => {
    if (ready && me) router.replace('/dashboard')
  }, [ready, me, router])

  return (
    <main className="signin">
      <section className="signin-panel">
        <a className="hero-mark" href="/" aria-label={PRODUCT_NAME}>
          <img src="/icon.svg" alt="" width={34} height={34} />
          <span>{PRODUCT_NAME}</span>
        </a>

        <div className="signin-body">
          <p className="hero-kicker">Workspace sign-in</p>
          <h1>Welcome back.<span>Your field team is waiting.</span></h1>
          <p className="signin-lede">Sign in to manage MR links, review doctor submissions and send approved letterheads to print.</p>

          {error && (
            <p className="signin-error" role="alert">
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10 5.5v5.5M10 13.6v.9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              {error}
            </p>
          )}

          <a className="hero-cta signin-cta" href="/api/auth/google">
            <GoogleMark />
            Continue with Google
          </a>
          <p className="signin-note">New to {PRODUCT_NAME}? Signing in creates your company workspace automatically. We only read your name, email and photo.</p>
        </div>

        <p className="hero-credit">
          {PRODUCT_NAME} is made by <a href="https://www.tatvacreative.com/" target="_blank" rel="noopener"><strong>{VENDOR_NAME}</strong></a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a>
        </p>
      </section>

      <aside className="signin-stage" aria-hidden="true">
        <figure className="signin-sheet">
          <div className="lh-frame"><Letterhead design="prestige" data={sample} /></div>
          <figcaption><span>No. 04</span> Prestige</figcaption>
        </figure>
      </aside>
    </main>
  )
}
