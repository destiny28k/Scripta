import Link from 'next/link'
import { ArrowRight, CheckCircle2, Link2, Palette, ShieldCheck, Smartphone, Stethoscope, Users } from 'lucide-react'
import { Letterhead } from '@/components/letterhead-designs'
import { BrandMark } from '@/components/letterhead-ui'

const sample = {
  doctor: 'Dr. Ananya Mehta', degree: 'MBBS, MD', specialization: 'Cardiology', registration: 'KA-2014-00871',
  clinic: 'Sunrise Heart Clinic', address: '12, MG Road', city: 'Bengaluru', state: 'Karnataka', pin: '560001',
  phone: '+91 98765 43210', timings: 'Mon–Sat · 10 AM – 1 PM, 6 – 9 PM',
}

const features = [
  { icon: Link2, title: 'One link per MR', text: 'Create a personal link for every medical representative and share it on WhatsApp in one tap.' },
  { icon: Palette, title: 'Live letterhead preview', text: 'Four elegant designs fill in as the MR types — the doctor sees their letterhead before you print.' },
  { icon: Smartphone, title: 'Built for the field', text: 'A fast, mobile-first form that works on any phone, with camera upload for the current letterhead.' },
  { icon: Users, title: 'One clean dashboard', text: 'Every submission lands in your dashboard — search, filter, review and export to Excel.' },
  { icon: ShieldCheck, title: 'Secure by default', text: 'Private workspaces per company, encrypted connections and links you can disable any time.' },
  { icon: Stethoscope, title: 'Made for pharma', text: 'Captures qualification, specialization, registration number and clinic details doctors expect.' },
]

const steps = [
  ['Add your MRs', 'Create your workspace and add your field team. Each MR gets a personal link.'],
  ['MR visits the doctor', 'The MR fills the doctor’s details and picks a letterhead design together with the doctor.'],
  ['You review & print', 'Submissions appear instantly in your dashboard, ready to review, export and print.'],
]

export default function Home() {
  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-wrap lp-nav-inner">
          <Link href="/" aria-label="Scripta home"><BrandMark /></Link>
          <nav>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <Link href="/login">Sign in</Link>
            <Link className="lp-btn lp-btn-sm" href="/signup">Get started</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div>
              <span className="lp-eyebrow">For pharma companies & their field teams</span>
              <h1>Doctor letterheads, <em>collected in the field.</em></h1>
              <p className="lp-lead">Scripta gives every medical representative a personal link. They capture the doctor’s details on their phone, the doctor picks a beautiful letterhead on the spot, and everything lands in your dashboard — ready to print.</p>
              <div className="lp-cta">
                <Link className="lp-btn" href="/signup">Create free workspace <ArrowRight aria-hidden="true" /></Link>
                <a className="lp-btn lp-btn-ghost" href="#how">See how it works</a>
              </div>
              <ul className="lp-checks">
                <li><CheckCircle2 aria-hidden="true" /> No app install for MRs</li>
                <li><CheckCircle2 aria-hidden="true" /> Live letterhead preview</li>
                <li><CheckCircle2 aria-hidden="true" /> Export to Excel</li>
              </ul>
            </div>
            <div className="lp-hero-art" aria-hidden="true">
              <div className="lp-sheet lp-sheet-back"><div className="lh-frame"><Letterhead design="prestige" data={sample} /></div></div>
              <div className="lp-sheet lp-sheet-front"><div className="lh-frame"><Letterhead design="heritage" data={sample} /></div></div>
            </div>
          </div>
        </section>

        <section className="lp-section" id="features">
          <div className="lp-wrap">
            <h2 className="lp-h2">Everything your letterhead program needs</h2>
            <p className="lp-sub">Replace paper forms, WhatsApp photos and spreadsheets with one simple flow.</p>
            <div className="lp-features">
              {features.map((f) => (
                <article key={f.title} className="lp-feature">
                  <span className="lp-feature-icon"><f.icon aria-hidden="true" /></span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section lp-designs">
          <div className="lp-wrap">
            <h2 className="lp-h2">Letterheads doctors are proud of</h2>
            <p className="lp-sub">Four professionally designed templates, filled with the doctor’s real details as the MR types.</p>
            <div className="lp-design-row">
              {(['heritage', 'executive', 'clarity', 'prestige'] as const).map((d) => (
                <div key={d} className="lp-design-card"><div className="lh-frame"><Letterhead design={d} data={sample} /></div><span>{d}</span></div>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section" id="how">
          <div className="lp-wrap">
            <h2 className="lp-h2">How it works</h2>
            <ol className="lp-steps">
              {steps.map(([t, d], i) => (
                <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-final">
          <div className="lp-wrap">
            <h2>Ready to modernise your letterhead program?</h2>
            <p>Set up your workspace and send your first MR link in under five minutes.</p>
            <Link className="lp-btn lp-btn-light" href="/signup">Get started free <ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-inner">
          <BrandMark />
          <span>© {new Date().getFullYear()} Scripta by Tatva Concepts. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
