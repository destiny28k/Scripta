import { cookies } from 'next/headers'
import { Letterhead } from '@/components/letterhead-designs'

const ERRORS: Record<string, string> = {
  cancelled: 'Sign-in was cancelled. You can try again whenever you’re ready.',
  expired: 'That sign-in attempt expired. Please try again.',
  google: 'We couldn’t complete sign-in with Google. Please try again.',
  not_configured: 'Google sign-in isn’t available right now. Please contact support.',
}

const sample = {
  doctor: 'Dr. Ananya Mehta', degree: 'MBBS, MD (Medicine)', specialization: 'Cardiology', registration: 'KA-2014-00871',
  clinic: 'Sunrise Heart Clinic', address: '12, MG Road', city: 'Bengaluru', state: 'Karnataka', pin: '560001',
  phone: '+91 98765 43210', timings: 'Mon–Sat · 10 AM – 1 PM, 6 – 9 PM',
}

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const error = ERRORS[(await searchParams).error ?? '']
  const signedIn = (await cookies()).has('scripta_session')
  return (
    <main className="hero">
      <div className="hero-copy">
        <a className="hero-mark" href="/" aria-label="Prescripta">
          <img src="/icon.svg" alt="" width={30} height={30} />
          <span>Prescripta</span>
        </a>

        <div className="hero-body">
          <p className="hero-kicker">Letterheads for pharma field teams</p>
          <h1>
            The doctor sees their letterhead
            <span> before it goes to print.</span>
          </h1>
          <p className="hero-lede">
            Your medical representative opens one link at the clinic, fills in the doctor’s details,
            and the doctor picks a design on the spot. Every request reaches your team ready to print.
          </p>
          {error && (
            <p className="signin-error" role="alert">
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10 5.5v5.5M10 13.6v.9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              {error}
            </p>
          )}
          {signedIn ? (
            <a className="hero-cta" href="/dashboard">Open your dashboard →</a>
          ) : (
          <a className="hero-cta" href="/api/auth/google">
            <svg viewBox="0 0 48 48" aria-hidden="true" width="18" height="18">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            Sign in with Google
          </a>
          )}
        </div>

        <p className="hero-credit">Prescripta is made by <a href="https://www.tatvacreative.com/" target="_blank" rel="noopener"><strong>Tatva Creative</strong></a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p>
      </div>

      <div className="hero-stage" aria-hidden="true">
        <div className="hero-sheet hero-sheet-3"><div className="lh-frame"><Letterhead design="clarity" data={sample} /></div></div>
        <div className="hero-sheet hero-sheet-2"><div className="lh-frame"><Letterhead design="executive" data={sample} /></div></div>
        <figure className="hero-sheet hero-sheet-1">
          <div className="lh-frame"><Letterhead design="heritage" data={sample} /></div>
          <figcaption><span>No. 01</span> Heritage</figcaption>
        </figure>
      </div>
    </main>
  )
}
