import type { ReactNode } from 'react'
import { SampleLetterhead, type SampleId } from '@/components/sample-designs'

export type LetterheadData = {
  doctor?: string
  degree?: string
  specialization?: string
  registration?: string
  clinic?: string
  address?: string
  city?: string
  state?: string
  pin?: string
  phone?: string
  timings?: string
  /** Uploaded clinic logo (data URL or same-origin URL); replaces the specialty sketch. */
  logo?: string
}

/** Every design ever offered, so older orders still render and keep their name. */
export const ALL_DESIGNS = [
  { id: 'heritage', name: 'Heritage', note: 'Classic serif · gold' },
  { id: 'executive', name: 'Executive', note: 'Navy · bold & modern' },
  { id: 'clarity', name: 'Clarity', note: 'Minimal · teal accent' },
  { id: 'prestige', name: 'Prestige', note: 'Emerald header band' },
  { id: 'vital', name: 'Vital', note: 'Pulse line · crimson' },
  { id: 'sage', name: 'Sage', note: 'Side panel · sage green' },
  { id: 'aura', name: 'Aura', note: 'Soft pastel · friendly' },
  { id: 'monarch', name: 'Monarch', note: 'Charcoal & gold' },
  { id: 'studio', name: 'Studio', note: 'Modern · large sketch' },
] as const

export type DesignId = (typeof ALL_DESIGNS)[number]['id']

/** Designs MRs can pick today (the sketch designs). */
const CURRENT = ['vital', 'sage', 'aura', 'monarch', 'studio']
export const DESIGNS = ALL_DESIGNS.filter((d) => CURRENT.includes(d.id))
export const DEFAULT_DESIGN: DesignId = 'vital'

const SAMPLE: Required<Omit<LetterheadData, 'logo'>> = {
  doctor: 'Dr. Ananya Mehta',
  degree: 'MBBS, MD',
  specialization: 'Cardiology',
  registration: 'KA-2014-00871',
  clinic: 'Sunrise Heart Clinic',
  address: '12, MG Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pin: '560001',
  phone: '+91 98765 43210',
  timings: 'Mon–Sat · 10 AM – 1 PM, 6 – 9 PM',
}

/** Returns the typed value, or the sample value styled as a placeholder. */
export function fieldGetter(data: LetterheadData) {
  return (key: Exclude<keyof LetterheadData, 'logo'>): ReactNode => {
    const v = data[key]?.trim()
    return v ? v : <span className="lh-ph">{SAMPLE[key]}</span>
  }
}

export function doctorName(data: LetterheadData): ReactNode {
  const raw = data.doctor?.trim().replace(/^dr\.?\s*/i, '')
  return raw ? `Dr. ${raw}` : <span className="lh-ph">{SAMPLE.doctor}</span>
}

export function monogram(data: LetterheadData) {
  const raw = (data.doctor?.trim().replace(/^dr\.?\s*/i, '') || 'Ananya Mehta').split(/\s+/)
  return (raw[0][0] + (raw.length > 1 ? raw[raw.length - 1][0] : '')).toUpperCase()
}

export function addressLine(data: LetterheadData, f: ReturnType<typeof fieldGetter>) {
  const has = data.address || data.city || data.state || data.pin
  if (!has) return <span className="lh-ph">{`${SAMPLE.address}, ${SAMPLE.city}, ${SAMPLE.state} – ${SAMPLE.pin}`}</span>
  return [data.address, data.city, data.state].filter((x) => x?.trim()).join(', ') + (data.pin ? ` – ${data.pin}` : '')
}

export function phone(data: LetterheadData): ReactNode {
  const p = data.phone?.trim()
  if (!p) return <span className="lh-ph">{SAMPLE.phone}</span>
  return p.startsWith('+') ? p : `+91 ${p}`
}

function PatientRow() {
  return (
    <div className="lh-patient">
      <span>Name <i /></span>
      <span className="lh-short">Age / Sex <i /></span>
      <span className="lh-short">Date <i /></span>
    </div>
  )
}

function Rx() {
  return <span className="lh-rx" aria-hidden="true">℞</span>
}

/* ---------------- Designs ---------------- */

function Heritage({ data }: { data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <div className="lh lh-heritage">
      <span className="lh-watermark">{monogram(data)}</span>
      <header>
        <span className="lh-mono">{monogram(data)}</span>
        <h3>{doctorName(data)}</h3>
        <p className="lh-degree">{f('degree')}</p>
        <p className="lh-spec">{f('specialization')}</p>
        <p className="lh-reg">Reg. No. {f('registration')}</p>
        <div className="lh-double-rule" />
      </header>
      <PatientRow />
      <Rx />
      <div className="lh-sign">Signature</div>
      <footer>
        <strong>{f('clinic')}</strong>
        <span>{addressLine(data, f)}</span>
        <span>☎ {phone(data)} &nbsp;·&nbsp; {f('timings')}</span>
      </footer>
    </div>
  )
}

function Executive({ data }: { data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <div className="lh lh-executive">
      <span className="lh-band" />
      <header>
        <div className="lh-left">
          <h3>{doctorName(data)}</h3>
          <p className="lh-degree">{f('degree')}</p>
          <p className="lh-spec">{f('specialization')}</p>
          <p className="lh-reg">Reg. No. {f('registration')}</p>
        </div>
        <div className="lh-right">
          <strong>{f('clinic')}</strong>
          <span>{addressLine(data, f)}</span>
          <span>{phone(data)}</span>
        </div>
      </header>
      <div className="lh-rules"><i /><b /></div>
      <PatientRow />
      <Rx />
      <div className="lh-sign">Signature</div>
      <footer>
        <span>{f('timings')}</span>
        <span>{phone(data)}</span>
      </footer>
    </div>
  )
}

function Clarity({ data }: { data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <div className="lh lh-clarity">
      <span className="lh-topbar" />
      <header>
        <div className="lh-left">
          <h3>{doctorName(data)}</h3>
          <p className="lh-spec">{f('specialization')}</p>
          <p className="lh-degree">{f('degree')} &nbsp;|&nbsp; Reg. {f('registration')}</p>
        </div>
        <div className="lh-right">
          <strong>{f('clinic')}</strong>
          <span>{addressLine(data, f)}</span>
          <span>{phone(data)}</span>
        </div>
      </header>
      <div className="lh-hair" />
      <PatientRow />
      <Rx />
      <div className="lh-sign">Signature</div>
      <footer>
        <span>{f('timings')}</span>
        <span className="lh-dot">•</span>
        <span>Not valid for medico-legal purposes</span>
      </footer>
      <span className="lh-bottombar" />
    </div>
  )
}

function Prestige({ data }: { data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <div className="lh lh-prestige">
      <header>
        <div className="lh-emblem" aria-hidden="true">
          <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z" fill="currentColor" /></svg>
        </div>
        <div className="lh-head-copy">
          <h3>{doctorName(data)}</h3>
          <p className="lh-degree">{f('degree')} &nbsp;·&nbsp; {f('specialization')}</p>
          <p className="lh-reg">Reg. No. {f('registration')}</p>
        </div>
        <div className="lh-head-clinic">
          <strong>{f('clinic')}</strong>
          <span>{phone(data)}</span>
        </div>
        <svg className="lh-wave" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h100v4C70 12 35 -2 0 7z" /></svg>
      </header>
      <PatientRow />
      <Rx />
      <div className="lh-sign">Signature</div>
      <footer>
        <svg className="lh-wave-foot" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10V5C30 -1 65 11 100 3v7z" /></svg>
        <div>
          <span>{addressLine(data, f)}</span>
          <span>{f('timings')}</span>
        </div>
      </footer>
    </div>
  )
}

export function Letterhead({ design, data }: { design: DesignId | string | undefined; data: LetterheadData }) {
  switch (design) {
    case 'executive': return <Executive data={data} />
    case 'clarity': return <Clarity data={data} />
    case 'prestige': return <Prestige data={data} />
    case 'vital': case 'sage': case 'aura': case 'monarch': case 'studio': return <SampleLetterhead design={design as SampleId} data={data} />
    default: return <Heritage data={data} />
  }
}
