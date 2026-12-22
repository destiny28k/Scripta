import type { ReactNode } from 'react'
import { SampleFileCover, type SampleId } from '@/components/sample-designs'
import { LogoOrArt } from '@/components/specialty-art'
import { addressLine, doctorName, fieldGetter, monogram, phone, type DesignId, type LetterheadData } from '@/components/letterhead-designs'

/** A doctor's patient file (folder): front cover, inside page and back cover, themed like the letterhead. */
export const FILE_PAGES = [
  { id: 'front', name: 'Front cover' },
  { id: 'inside', name: 'Inside page' },
  { id: 'back', name: 'Back cover' },
] as const

export type FilePageId = (typeof FILE_PAGES)[number]['id']

const SKETCH_DESIGNS = ['vital', 'sage', 'aura', 'monarch', 'studio']

function Emblem({ design, data }: { design: string; data: LetterheadData }) {
  if (data.logo || SKETCH_DESIGNS.includes(design)) return <span className={`pf-emblem pf-sketch ${data.logo ? 'has-logo' : ''}`}><LogoOrArt logo={data.logo} specialty={data.specialization || 'Cardiology'} /></span>
  if (design === 'prestige' || design === 'clarity') {
    return (
      <span className="pf-emblem" aria-hidden="true">
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z" fill="currentColor" /></svg>
      </span>
    )
  }
  return <span className="pf-mono">{monogram(data)}</span>
}

function Line({ label, short }: { label: string; short?: boolean }) {
  return <span className={short ? 'pf-line pf-line-short' : 'pf-line'}>{label}<i /></span>
}

function Front({ design, data }: { design: string; data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <>
      <div className="pf-cover-top">
        <Emblem design={design} data={data} />
        <h3>{doctorName(data)}</h3>
        <p className="pf-degree">{f('degree')}</p>
        <p className="pf-spec">{f('specialization')}</p>
        <p className="pf-reg">Reg. No. {f('registration')}</p>
      </div>
      <div className="pf-clinic">
        <span className="pf-rule" />
        <strong>{f('clinic')}</strong>
        <span className="pf-rule" />
      </div>
      <div className="pf-patient-card">
        <p className="pf-card-title">Patient file</p>
        <Line label="Name" />
        <div className="pf-line-row"><Line label="Age / Sex" short /><Line label="File No." short /></div>
        <div className="pf-line-row"><Line label="Mobile" short /><Line label="First visit" short /></div>
      </div>
      <div className="pf-cover-foot">
        <span>{addressLine(data, f)}</span>
        <span>☎ {phone(data)}</span>
      </div>
    </>
  )
}

function Inside({ data }: { data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <>
      <div className="pf-inside-head">
        {data.logo && <img className="pf-inside-logo" src={data.logo} alt="" />}
        <div className="pf-inside-main">
          <strong>{f('clinic')}</strong>
          <span>{doctorName(data)} · {f('degree')}</span>
        </div>
        <div className="pf-inside-clinic">
          <span>{f('specialization')}</span>
          <span>{phone(data)}</span>
        </div>
      </div>
      <div className="pf-inside-patient"><Line label="Patient" /><Line label="Age / Sex" short /><Line label="File No." short /></div>
      <p className="pf-section-title">Visit record</p>
      <div className="pf-table" role="presentation">
        <div className="pf-tr pf-th"><span>Date</span><span>Complaints &amp; findings</span><span>Diagnosis / Advice</span><span>Next visit</span></div>
        {Array.from({ length: 11 }, (_, i) => <div className="pf-tr" key={i}><span /><span /><span /><span /></div>)}
      </div>
      <div className="pf-vitals">
        {['BP', 'Pulse', 'Weight', 'Sugar', 'Allergies'].map((v) => <span key={v}>{v}<i /></span>)}
      </div>
    </>
  )
}

function Back({ design, data }: { design: string; data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <>
      <div className="pf-back-main">
        <Emblem design={design} data={data} />
        <strong className="pf-back-clinic">{f('clinic')}</strong>
        <span className="pf-back-addr">{addressLine(data, f)}</span>
        <div className="pf-back-grid">
          <div><small>Consultation hours</small><span>{f('timings')}</span></div>
          <div><small>Appointments</small><span>{phone(data)}</span></div>
        </div>
      </div>
      <ul className="pf-notes">
        <li>Please bring this file on every visit.</li>
        <li>Carry all previous reports and prescriptions.</li>
        <li>Take medicines only as prescribed.</li>
      </ul>
      <div className="pf-back-foot">
        <span>{doctorName(data)}</span>
        <span>{f('specialization')}</span>
      </div>
    </>
  )
}

export function PatientFile({ design, page, data }: { design: DesignId | string | undefined; page: FilePageId; data: LetterheadData }) {
  const d = design ?? 'heritage'
  if (page === 'front' && SKETCH_DESIGNS.includes(d)) return <SampleFileCover design={d as SampleId} data={data} />
  let body: ReactNode
  if (page === 'inside') body = <Inside data={data} />
  else if (page === 'back') body = <Back design={d} data={data} />
  else body = <Front design={d} data={data} />
  return <div className={`pf pf-${d} pf-page-${page}`}>{body}</div>
}
