'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { Building2, Camera, CheckCircle2, ChevronLeft, ChevronRight, Eye, FileText, FolderOpen, ImagePlus, Link2Off, Palette, Plus, ShieldCheck, Stethoscope, X } from 'lucide-react'
import { DEFAULT_DESIGN, DESIGNS, Letterhead, type DesignId, type LetterheadData } from '@/components/letterhead-designs'
import { FILE_PAGES, PatientFile, type FilePageId } from '@/components/patient-file'
import { PAPER_SIZES, PRODUCT_NAME, VENDOR_NAME, degrees, indianStates, specialties, type DoctorSubmission, type PaperSize } from '@/lib/letterhead-data'
import { formatDate, initials, submitDoctor, todayIso, usePublicLink } from '@/lib/store'
import { BrandMark, Toast } from '@/components/letterhead-ui'
import { shrinkLogo } from '@/lib/logo'

type FieldProps = {
  label: string
  name: string
  placeholder?: string
  required?: boolean
  type?: string
  inputMode?: 'numeric' | 'tel' | 'text'
  pattern?: string
  maxLength?: number
  hint?: string
  autoComplete?: string
  wide?: boolean
  prefix?: string
}

function Field({ label, name, required = true, hint, wide, prefix, ...rest }: FieldProps) {
  return (
    <label className={`mr-field ${wide ? 'mr-field-wide' : ''}`}>
      <span className="mr-label">{label}{required ? <em aria-hidden="true">*</em> : <small>Optional</small>}</span>
      <span className={prefix ? 'mr-input-group' : 'mr-input-plain'}>
        {prefix && <b>{prefix}</b>}
        <input name={name} required={required} enterKeyHint="next" {...rest} />
      </span>
      {hint && <small className="mr-hint">{hint}</small>}
    </label>
  )
}

function SelectField({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <label className="mr-field">
      <span className="mr-label">{label}<em aria-hidden="true">*</em></span>
      <select name={name} required defaultValue=""><option value="" disabled>Select {label.toLowerCase()}</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  )
}

function Section({ icon, title, sub, children }: { icon: ReactNode; title: string; sub: string; children: ReactNode }) {
  return (
    <section className="mr-section">
      <header className="mr-section-head"><span className="mr-section-icon">{icon}</span><div><h2>{title}</h2><p>{sub}</p></div></header>
      <div className="mr-grid">{children}</div>
    </section>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="mr-page">
      <header className="mr-header"><div className="mr-header-inner"><BrandMark /><span className="mr-secure"><ShieldCheck aria-hidden="true" /> Secure form</span></div></header>
      <div className="mr-container">{children}</div>
      <footer className="mr-footer">Powered by {PRODUCT_NAME} · {VENDOR_NAME}</footer>
    </main>
  )
}

export function MRPortal({ token }: { token: string }) {
  const [link, linkReady, linkError] = usePublicLink(token)
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [fileError, setFileError] = useState('')
  const [justSubmitted, setJustSubmitted] = useState('')
  const [toast, setToast] = useState('')
  const [pads, setPads] = useState(4)
  const [design, setDesign] = useState<DesignId>(DEFAULT_DESIGN)
  const [showPreview, setShowPreview] = useState<null | { product: Product; page: FilePageId }>(null)
  const [files, setFiles] = useState(0)
  const [paperSize, setPaperSize] = useState<PaperSize>('A4')
  const [logo, setLogo] = useState('')
  const [logoError, setLogoError] = useState('')
  const logoInput = useRef<HTMLInputElement>(null)
  const [fields, setDraft] = useState<LetterheadData>({})
  const draft: LetterheadData = logo ? { ...fields, logo } : fields
  const [lastSubmitted, setLastSubmitted] = useState<{ design: DesignId; data: LetterheadData; pads: number; files: number; paperSize: PaperSize } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const clearToast = useCallback(() => setToast(''), [])

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [justSubmitted])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  if (!linkReady || (!link && !linkError)) return <Shell><div className="mr-card mr-center"><span className="mr-spinner" aria-label="Loading" /></div></Shell>

  if (!link || link.status !== 'active') {
    const title = !link ? 'We couldn’t load this page' : link.status === 'disabled' ? 'This link has been disabled' : 'This link isn’t valid'
    const text = !link ? 'Please check your internet connection and try again.' : `Please contact your ${link.status === 'disabled' ? link.orgName : 'company'} admin for a new submission link.`
    return (
      <Shell>
        <div className="mr-card mr-center">
          <span className="mr-state-icon mr-state-error"><Link2Off aria-hidden="true" /></span>
          <h1>{title}</h1>
          <p>{text}</p>
          {!link && <button className="mr-primary" onClick={() => window.location.reload()}>Try again</button>}
        </div>
      </Shell>
    )
  }

  const rep = link.rep
  const orgName = link.orgName
  const mine = link.submissions
  const today = mine.filter((s) => s.date === todayIso())

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.currentTarget.files?.[0]
    if (!f) return
    if (f.size > 10 * 1024 * 1024) return setFileError('File must be smaller than 10 MB.')
    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(f.type)) return setFileError('Please upload a JPG, PNG or PDF.')
    setFileError('')
    setFile(f)
    setPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : '')
  }
  const removeFile = () => { setFile(null); setPreview(''); if (fileInput.current) fileInput.current.value = '' }

  const onLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.currentTarget.files?.[0]
    if (!f) return
    setLogoError('')
    try {
      setLogo(await shrinkLogo(f))
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'We couldn’t read that image.')
    }
  }
  const removeLogo = () => { setLogo(''); setLogoError(''); if (logoInput.current) logoInput.current.value = '' }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const body = new FormData(form)
    body.set('design', design)
    body.set('pads', String(pads))
    body.set('files', String(files))
    body.set('paperSize', paperSize)
    if (logo) body.set('logo', logo)
    if (file) body.set('letterhead', file)
    setBusy(true)
    setSubmitError('')
    try {
      const res = await submitDoctor(token, body)
      form.reset()
      removeFile()
      setPads(4)
      setFiles(0)
      removeLogo()
      setPaperSize('A4')
      setLastSubmitted({ design, data: draft, pads, files, paperSize })
      setDraft({})
      setJustSubmitted(res.doctor)
      setToast('Submitted successfully')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not submit. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (justSubmitted) {
    return (
      <Shell>
        <div className="mr-card mr-center">
          <span className="mr-state-icon mr-state-ok"><CheckCircle2 aria-hidden="true" /></span>
          <h1>Submitted!</h1>
          <p><strong>{justSubmitted}</strong> has been sent to {orgName}.</p>
          {lastSubmitted && (
            <div className="mr-submitted-preview">
              <div className="lh-frame"><Letterhead design={lastSubmitted.design} data={lastSubmitted.data} /></div>
              <small>{DESIGNS.find((d) => d.id === lastSubmitted.design)?.name} letterhead · {lastSubmitted.paperSize} · {lastSubmitted.pads} pad{lastSubmitted.pads > 1 ? 's' : ''} ({lastSubmitted.pads * 100} sheets)</small>
            </div>
          )}
          {lastSubmitted && lastSubmitted.files > 0 && (
            <div className="mr-submitted-file">
              <div className="mr-submitted-file-pages">
                {FILE_PAGES.map((pg) => (
                  <figure key={pg.id}>
                    <div className="lh-frame"><PatientFile design={lastSubmitted.design} page={pg.id} data={lastSubmitted.data} /></div>
                    <figcaption>{pg.name}</figcaption>
                  </figure>
                ))}
              </div>
              <small>Patient file · {lastSubmitted.files} copies</small>
            </div>
          )}
          <button className="mr-primary" onClick={() => setJustSubmitted('')}><Plus aria-hidden="true" /> Add another doctor</button>
        </div>
        <History list={today.length ? today : mine.slice(0, 5)} title={today.length ? `Submitted today · ${today.length}` : 'Your recent submissions'} />
        <Toast message={toast} onDone={clearToast} />
      </Shell>
    )
  }

  return (
    <Shell>
      <section className="mr-hello">
        <div className="mr-hello-top">
          <span className="mr-avatar">{initials(rep.name)}</span>
          <div className="mr-hello-copy">
            <small>{orgName} · Welcome, {rep.name.split(' ')[0]}</small>
            <h1>Add a new doctor</h1>
          </div>
          {mine.length > 0 && <span className="mr-count"><strong>{mine.length}</strong> doctor{mine.length > 1 ? 's' : ''} added</span>}
        </div>
      </section>

      <form className="mr-form" onSubmit={submit} onChange={(e) => setDraft(readDraft(e.currentTarget))}>

        <Section icon={<Stethoscope aria-hidden="true" />} title="Doctor details" sub="As it should appear on the letterhead">
          <Field name="fullName" label="Doctor’s full name" placeholder="e.g. Ananya Mehta" autoComplete="name" hint="Don’t add “Dr.” — we add it for you" wide />
          <SelectField name="qualification" label="Qualification" options={degrees} />
          <SelectField name="specialization" label="Specialization" options={specialties} />
          <Field name="registration" label="Registration no." placeholder="e.g. KA-2014-00871" />
          <Field name="phone" label="Mobile number" type="tel" inputMode="tel" prefix="+91" placeholder="98765 43210" pattern="[6-9][0-9]{4}\s?[0-9]{5}" maxLength={11} autoComplete="tel-national" required={false} />
        </Section>

        <Section icon={<Building2 aria-hidden="true" />} title="Clinic / hospital" sub="Where the doctor practises">
          <Field name="clinic" label="Clinic or hospital name" placeholder="e.g. Apollo Hospitals" autoComplete="organization" wide />
          <Field name="address" label="Address" placeholder="Building, street, area" autoComplete="street-address" wide />
          <Field name="city" label="City" placeholder="e.g. Bengaluru" autoComplete="address-level2" />
          <SelectField name="state" label="State" options={indianStates} />
          <Field name="pin" label="PIN code" inputMode="numeric" placeholder="560001" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" />
          <Field name="timings" label="Clinic timings" placeholder="e.g. Mon–Sat · 10 AM – 1 PM, 6 – 9 PM" required={false} wide />
          <div className="mr-field mr-field-wide">
            <span className="mr-label">Clinic logo<small>Optional</small></span>
            {logo ? (
              <div className="mr-file mr-logo-file">
                <img src={logo} alt="Clinic logo" />
                <span><strong>Logo added</strong><small>Shown on the letterhead and patient file</small></span>
                <button type="button" onClick={removeLogo} aria-label="Remove logo"><X aria-hidden="true" /></button>
              </div>
            ) : (
              <label htmlFor="clinic-logo" className={`mr-dropzone ${logoError ? 'mr-dropzone-error' : ''}`}>
                <span className="mr-dropzone-icon"><ImagePlus aria-hidden="true" /></span>
                <span><strong>Upload clinic logo</strong><small>JPG or PNG · without one we use the specialty symbol</small></span>
              </label>
            )}
            <input id="clinic-logo" ref={logoInput} className="visually-hidden-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={onLogo} />
            {logoError && <small className="mr-error" role="alert">{logoError}</small>}
          </div>
        </Section>

        <section className="mr-section mr-design-section">
          <header className="mr-section-head">
            <span className="mr-section-icon"><Palette aria-hidden="true" /></span>
            <div><h2>Choose letterhead design</h2><p>Updates live as you type — show it to the doctor</p></div>
          </header>
          <div className="mr-design">
            <div className="mr-design-preview">
              <div className="lh-frame"><Letterhead design={design} data={draft} /></div>
            </div>
            <div className="mr-design-caption">
              <span><strong>{DESIGNS.find((d) => d.id === design)?.name}</strong> · {DESIGNS.find((d) => d.id === design)?.note}</span>
              <button type="button" className="mr-preview-link" onClick={() => setShowPreview({ product: 'letterhead', page: 'front' })}><Eye aria-hidden="true" /> Full preview</button>
            </div>
            <div className="mr-design-options" role="radiogroup" aria-label="Letterhead design">
              {DESIGNS.map((d) => (
                <div key={d.id} role="radio" tabIndex={0} aria-checked={design === d.id} className="mr-design-option" onClick={() => setDesign(d.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDesign(d.id) } }}>
                  <div className="lh-frame"><Letterhead design={d.id} data={draft} /></div>
                  <span className="mr-opt-name">{d.name}</span>
                  <small>{d.note}</small>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mr-section">
          <header className="mr-section-head">
            <span className="mr-section-icon"><FolderOpen aria-hidden="true" /></span>
            <div><h2>Patient file</h2><p>Matches the {DESIGNS.find((d) => d.id === design)?.name} letterhead · tap a page to see it large</p></div>
          </header>
          <div className="mr-file-pages">
            {FILE_PAGES.map((pg) => (
              <button key={pg.id} type="button" className="mr-file-page" onClick={() => setShowPreview({ product: 'file', page: pg.id })}>
                <div className="lh-frame"><PatientFile design={design} page={pg.id} data={draft} /></div>
                <span>{pg.name}</span>
              </button>
            ))}
          </div>
        </section>

        <Section icon={<FileText aria-hidden="true" />} title="Size & quantity" sub="Tell the printer exactly what to make">
          <fieldset className="mr-field mr-field-wide mr-sizes">
            <legend className="mr-label">Letterhead size<em aria-hidden="true">*</em></legend>
            {PAPER_SIZES.map((p) => (
              <label key={p.id} className="mr-size">
                <input type="radio" name="paperSize" value={p.id} checked={paperSize === p.id} onChange={() => setPaperSize(p.id)} />
                <i className={`mr-size-sheet is-${p.id.toLowerCase()}`} aria-hidden="true" />
                <span><strong>{p.id}</strong><small>{p.note} · {p.mm}</small></span>
              </label>
            ))}
          </fieldset>
          <div className="mr-field mr-field-wide">
            <span className="mr-label">Photo of current letterhead<small>Optional</small></span>
            {file ? (
              <div className="mr-file">
                {preview ? <img src={preview} alt="" /> : <span className="mr-file-pdf"><FileText aria-hidden="true" /></span>}
                <span><strong>{file.name}</strong><small>{(file.size / 1024 / 1024).toFixed(2)} MB · ready</small></span>
                <button type="button" onClick={removeFile} aria-label="Remove file"><X aria-hidden="true" /></button>
              </div>
            ) : (
              <label htmlFor="lh-file" className={`mr-dropzone ${fileError ? 'mr-dropzone-error' : ''}`}>
                <span className="mr-dropzone-icon"><Camera aria-hidden="true" /></span>
                <span><strong>Take a photo or upload</strong><small>JPG, PNG or PDF · max 10 MB</small></span>
              </label>
            )}
            <input id="lh-file" ref={fileInput} className="visually-hidden-input" type="file" accept="image/jpeg,image/png,application/pdf" onChange={onFile} />
            {fileError && <small className="mr-error" role="alert">{fileError}</small>}
          </div>
          <div className="mr-field">
            <span className="mr-label">Number of pads</span>
            <div className="mr-stepper">
              <button type="button" onClick={() => setPads((p) => Math.max(1, p - 1))} aria-label="Fewer pads">−</button>
              <input type="number" inputMode="numeric" min={1} max={50} value={pads} onChange={(e) => setPads(Math.min(50, Math.max(1, Number(e.target.value) || 1)))} aria-label="Number of pads" />
              <button type="button" onClick={() => setPads((p) => Math.min(50, p + 1))} aria-label="More pads">+</button>
            </div>
            <small className="mr-hint">100 sheets per pad · {pads * 100} sheets total</small>
          </div>
          <div className="mr-field">
            <span className="mr-label">Patient files<small>Optional</small></span>
            <div className="mr-stepper">
              <button type="button" onClick={() => setFiles((n) => Math.max(0, n - 50))} aria-label="Fewer files">−</button>
              <input type="number" inputMode="numeric" min={0} max={5000} step={50} value={files} onChange={(e) => setFiles(Math.min(5000, Math.max(0, Math.round(Number(e.target.value) || 0))))} aria-label="Number of patient files" />
              <button type="button" onClick={() => setFiles((n) => Math.min(5000, n + 50))} aria-label="More files">+</button>
            </div>
            <small className="mr-hint">{files ? `${files} files in the ${DESIGNS.find((d) => d.id === design)?.name} design` : 'Leave at 0 if the doctor only needs letterheads'}</small>
          </div>
          <label className="mr-field mr-field-wide">
            <span className="mr-label">Notes for the design team<small>Optional</small></span>
            <textarea name="instructions" rows={3} placeholder="Anything to keep or change on the letterhead" />
          </label>
        </Section>

        {submitError && <p className="mr-error mr-submit-error" role="alert">{submitError}</p>}
        <div className="mr-submit-bar">
          <span className="mr-submit-note"><ShieldCheck aria-hidden="true" /> Shared only with {orgName}</span>
          <div className="mr-submit-actions">
            <button className="mr-secondary" type="button" onClick={() => setShowPreview({ product: 'letterhead', page: 'front' })}><Eye aria-hidden="true" /> Preview</button>
            <button className="mr-primary" type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit doctor details'}</button>
          </div>
        </div>
      </form>

      {showPreview && <PreviewModal data={draft} design={design} pads={pads} files={files} paperSize={paperSize} initial={showPreview} onDesign={setDesign} onClose={() => setShowPreview(null)} />}
      <History list={mine.slice(0, 5)} title="Your recent submissions" />
      <Toast message={toast} onDone={clearToast} />
    </Shell>
  )
}

type Product = 'letterhead' | 'file'

function PreviewModal({ data, design, pads, files, paperSize, initial, onDesign, onClose }: { data: LetterheadData; design: DesignId; pads: number; files: number; paperSize: PaperSize; initial: { product: Product; page: FilePageId }; onDesign: (d: DesignId) => void; onClose: () => void }) {
  const [product, setProduct] = useState<Product>(initial.product)
  const [page, setPage] = useState<FilePageId>(initial.page)
  const index = DESIGNS.findIndex((d) => d.id === design)
  const current = DESIGNS[index]
  const step = useCallback((dir: number) => onDesign(DESIGNS[(index + dir + DESIGNS.length) % DESIGNS.length].id), [index, onDesign])
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', onKey) }
  }, [onClose, step])

  const missing = !data.doctor || !data.clinic

  return (
    <div className="mr-preview" role="dialog" aria-modal="true" aria-label="Letterhead preview">
      <header className="mr-preview-head">
        <div className="mr-preview-tabs" role="tablist" aria-label="Product">
          <button type="button" role="tab" aria-selected={product === 'letterhead'} onClick={() => setProduct('letterhead')}>Letterhead</button>
          <button type="button" role="tab" aria-selected={product === 'file'} onClick={() => setProduct('file')}>Patient file</button>
        </div>
        <div>
          <small>Preview · {index + 1} of {DESIGNS.length}</small>
          <strong>{current.name}</strong>
        </div>
        <button type="button" className="mr-preview-close" onClick={onClose} aria-label="Close preview"><X aria-hidden="true" /></button>
      </header>

      <div
        className="mr-preview-stage"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
          touchX.current = null
        }}
      >
        <button type="button" className="mr-preview-arrow" onClick={() => step(-1)} aria-label="Previous design"><ChevronLeft aria-hidden="true" /></button>
        <div className={`mr-preview-sheet ${product === 'file' ? 'is-file' : ''}`}>
          <div className="lh-frame">{product === 'file' ? <PatientFile design={design} page={page} data={data} /> : <Letterhead design={design} data={data} />}</div>
        </div>
        <button type="button" className="mr-preview-arrow" onClick={() => step(1)} aria-label="Next design"><ChevronRight aria-hidden="true" /></button>
      </div>

      <footer className="mr-preview-foot">
        {product === 'file' && (
          <div className="mr-preview-pages" role="tablist" aria-label="File page">
            {FILE_PAGES.map((pg) => <button key={pg.id} type="button" role="tab" aria-selected={pg.id === page} onClick={() => setPage(pg.id)}>{pg.name}</button>)}
          </div>
        )}
        {missing && <p className="mr-preview-hint">Grey text is a sample — fill in the doctor’s name and clinic to see their own letterhead.</p>}
        <div className="mr-preview-chips" role="radiogroup" aria-label="Letterhead design">
          {DESIGNS.map((d) => (
            <button key={d.id} type="button" role="radio" aria-checked={d.id === design} className="mr-preview-chip" onClick={() => onDesign(d.id)}>{d.name}</button>
          ))}
        </div>
        <div className="mr-preview-actions">
          <span>{product === 'file' ? (files ? `${files} patient files` : 'No files added yet') : `${paperSize} · ${pads} pad${pads > 1 ? 's' : ''} · ${pads * 100} sheets`}</span>
          <button type="button" className="mr-primary" onClick={onClose}>Use {current.name} design</button>
        </div>
      </footer>
    </div>
  )
}

function History({ list, title }: { list: Pick<DoctorSubmission, 'id' | 'doctor' | 'clinic' | 'city' | 'date'>[]; title: string }) {
  if (!list.length) return null
  return (
    <section className="mr-card">
      <h2 className="mr-card-title">{title}</h2>
      <ul className="mr-history">
        {list.map((s) => (
          <li key={s.id}>
            <span className="mr-avatar mr-avatar-sm">{initials(s.doctor)}</span>
            <span className="mr-history-main"><strong>{s.doctor}</strong><small>{s.clinic} · {s.city}</small></span>
            <time>{formatDate(s.date)}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}

function readDraft(form: HTMLFormElement): LetterheadData {
  const v = new FormData(form)
  const get = (k: string) => String(v.get(k) ?? '')
  return {
    doctor: get('fullName'),
    degree: get('qualification'),
    specialization: get('specialization'),
    registration: get('registration'),
    phone: get('phone'),
    clinic: get('clinic'),
    address: get('address'),
    city: get('city'),
    state: get('state'),
    pin: get('pin'),
    timings: get('timings'),
  }
}
