import { addressLine, doctorName, fieldGetter, phone, type LetterheadData } from '@/components/letterhead-designs'
import { LogoOrArt, SpecialtyArt } from '@/components/specialty-art'

export type SampleId = 'vital' | 'sage' | 'aura' | 'monarch' | 'studio'

function Pulse() {
  return (
    <svg className="sx-pulse" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 7h86l3-5 4 9 4-11 4 13 3-6h96" />
    </svg>
  )
}

function Body() {
  return (
    <>
      <div className="lh-patient"><span>Name <i /></span><span className="lh-short">Age / Sex <i /></span><span className="lh-short">Date <i /></span></div>
      <span className="lh-rx" aria-hidden="true">℞</span>
      <div className="lh-sign">Signature</div>
    </>
  )
}

/** Headers and footers are kept slim on purpose: doctors need the sheet for writing. */
export function SampleLetterhead({ design, data }: { design: SampleId; data: LetterheadData }) {
  const f = fieldGetter(data)
  const spec = data.specialization || 'Cardiology' // match the sample placeholder until one is chosen
  switch (design) {
    case 'vital':
      return (
        <div className="lh sx sx-vital">
          <header>
            <div>
              <h3>{doctorName(data)}</h3>
              <p className="sx-deg">{f('degree')} · Reg. No. {f('registration')}</p>
              <p className="sx-spec">{f('specialization')}</p>
            </div>
            <span className={`sx-badge ${data.logo ? 'has-logo' : ''}`}><LogoOrArt logo={data.logo} specialty={spec} /></span>
          </header>
          <Pulse />
          <Body />
          <footer>
            <div><strong>{f('clinic')}</strong><span>{addressLine(data, f)}</span></div>
            <div className="sx-r"><span>☎ {phone(data)}</span><span>{f('timings')}</span></div>
          </footer>
        </div>
      )
    case 'sage':
      return (
        <div className="lh sx sx-sage">
          <aside>
            <LogoOrArt logo={data.logo} specialty={spec} className="sx-side-art" />
            <div className="sx-side-block"><small>Clinic</small><strong>{f('clinic')}</strong><span>{addressLine(data, f)}</span></div>
            <div className="sx-side-block"><small>Timings</small><span>{f('timings')}</span></div>
            <div className="sx-side-block"><small>Call</small><span>{phone(data)}</span></div>
          </aside>
          <main>
            <header>
              <h3>{doctorName(data)}</h3>
              <p className="sx-spec">{f('degree')} · {f('specialization')} · Reg. {f('registration')}</p>
            </header>
            <Body />
          </main>
        </div>
      )
    case 'aura':
      return (
        <div className="lh sx sx-aura">
          <span className="sx-blob sx-blob-a" /><span className="sx-blob sx-blob-b" /><span className="sx-blob sx-blob-c" />
          <SpecialtyArt specialty={spec} className="sx-watermark" />
          <header>
            <span className={`sx-round ${data.logo ? 'has-logo' : ''}`}><LogoOrArt logo={data.logo} specialty={spec} /></span>
            <div>
              <h3>{doctorName(data)}</h3>
              <p className="sx-deg">{f('degree')} · {f('specialization')}</p>
              <p className="sx-reg">Reg. No. {f('registration')}</p>
            </div>
          </header>
          <Body />
          <footer>
            <div><strong>{f('clinic')}</strong><span>{addressLine(data, f)}</span></div>
            <div className="sx-r"><span>☎ {phone(data)}</span><span>{f('timings')}</span></div>
          </footer>
        </div>
      )
    case 'monarch':
      return (
        <div className="lh sx sx-monarch">
          <header>
            <div>
              <h3>{doctorName(data)}</h3>
              <p className="sx-deg">{f('degree')} · Reg. {f('registration')}</p>
              <p className="sx-spec">{f('specialization')}</p>
            </div>
            <LogoOrArt logo={data.logo} specialty={spec} className="sx-gold-art" />
            <div className="sx-r">
              <strong>{f('clinic')}</strong>
              <span>{phone(data)}</span>
            </div>
          </header>
          <div className="sx-gold-rule" />
          <Body />
          <footer><span>{addressLine(data, f)}</span><span>{f('timings')}</span></footer>
        </div>
      )
    default:
      return (
        <div className="lh sx sx-studio">
          <SpecialtyArt specialty={spec} className="sx-corner-art" />
          <header>
            <div>
              <h3>{doctorName(data)}</h3>
              <p className="sx-deg">{f('degree')} &nbsp;/&nbsp; Reg. {f('registration')}</p>
              <p className="sx-spec">{f('specialization')}</p>
            </div>
            <LogoOrArt logo={data.logo} specialty={spec} className="sx-head-art" />
          </header>
          <span className="sx-accent" />
          <Body />
          <footer>
            <div><strong>{f('clinic')}</strong><span>{addressLine(data, f)}</span></div>
            <div className="sx-r"><span>{phone(data)}</span><span>{f('timings')}</span></div>
          </footer>
        </div>
      )
  }
}

/** File cover: the clinic leads, with the doctor's name smaller beneath it. */
export function SampleFileCover({ design, data }: { design: SampleId; data: LetterheadData }) {
  const f = fieldGetter(data)
  return (
    <div className={`sxf sxf-${design}`}>
      {design === 'aura' && <><span className="sx-blob sx-blob-a" /><span className="sx-blob sx-blob-c" /></>}
      <div className="sxf-top">
        <span className={`sxf-art ${data.logo ? 'has-logo' : ''}`}><LogoOrArt logo={data.logo} specialty={data.specialization || 'Cardiology'} /></span>
        <h3>{f('clinic')}</h3>
        <p className="sxf-doctor">{doctorName(data)}</p>
        <p className="sxf-deg">{f('degree')}</p>
        <p className="sxf-spec">{f('specialization')}</p>
      </div>
      {design === 'vital' && <Pulse />}
      <div className="sxf-card">
        <p>Patient file</p>
        <span>Name <i /></span>
        <div><span>Age / Sex <i /></span><span>File No. <i /></span></div>
        <div><span>Mobile <i /></span><span>First visit <i /></span></div>
      </div>
      <div className="sxf-foot"><span>{addressLine(data, f)}</span><span>☎ {phone(data)}</span></div>
    </div>
  )
}
