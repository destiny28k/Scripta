'use client'

import { FILE_PAGES, PatientFile } from '@/components/patient-file'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Save,
  Search,
  Stethoscope,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { PAPER_SIZES, type DoctorSubmission, type MedicalRep, type SubmissionStatus } from '@/lib/letterhead-data'
import { createRep, formatDate, initials, logout, setSubmissionStatus, todayIso, updateProfile, updateRep, useMe, useReps, useSubmissions, type Me } from '@/lib/store'
import { BrandMark, StatusBadge, Toast } from '@/components/letterhead-ui'
import { ALL_DESIGNS, Letterhead } from '@/components/letterhead-designs'

type Tab = 'Overview' | 'Medical Representatives' | 'Doctor Submissions' | 'Profile'

const tabs: { label: Tab; icon: typeof Users }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Medical Representatives', icon: Users },
  { label: 'Doctor Submissions', icon: Stethoscope },
  { label: 'Profile', icon: UserRound },
]

function mrLink(token: string) {
  const origin = typeof window === 'undefined' ? '' : window.location.origin
  return `${origin}/mr/${token}`
}

function daysAgo(iso: string) {
  return (Date.now() - new Date(iso + 'T00:00:00').getTime()) / 86_400_000
}

function exportCsv(rows: DoctorSubmission[]) {
  const headers = ['ID', 'Doctor', 'Degree', 'Specialization', 'Registration', 'Clinic', 'Address', 'City', 'State', 'PIN', 'Phone', 'MR', 'Date', 'Status', 'Paper size', 'Pads', 'Sheets/Pad', 'Patient files', 'Instructions']
  const lines = rows.map((r) => [r.id, r.doctor, r.degree, r.specialization, r.registration, r.clinic, r.address, r.city, r.state, r.pin, r.phone, r.mrName, r.date, r.status, r.paperSize ?? 'A4', r.pads, r.sheetsPerPad, r.filesQty ?? 0, r.instructions ?? ''])
  const csv = [headers, ...lines].map((line) => line.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `doctor-submissions-${todayIso()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/* ---------- Overview ---------- */

function Overview({ subs, reps, go }: { subs: DoctorSubmission[]; reps: MedicalRep[]; go: (tab: Tab) => void }) {
  const stats = [
    { label: 'Total submissions', value: subs.length, icon: Stethoscope, tone: 'teal' },
    { label: 'New this week', value: subs.filter((s) => daysAgo(s.date) <= 7).length, icon: Clock3, tone: 'blue' },
    { label: 'Pending review', value: subs.filter((s) => s.status === 'New').length, icon: CheckCircle2, tone: 'amber' },
    { label: 'Active MR links', value: reps.filter((r) => r.active).length, icon: Link2, tone: 'violet' },
  ]
  const recent = [...subs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  return (
    <>
      <section className="metric-grid metric-grid-4" aria-label="Summary">
        {stats.map((s) => (
          <article className="metric-card" key={s.label}>
            <span className={`metric-icon metric-icon-${s.tone}`}><s.icon aria-hidden="true" /></span>
            <p className="metric-label">{s.label}</p>
            <strong className="metric-value">{s.value}</strong>
          </article>
        ))}
      </section>
      <section className="panel simple-panel">
        <div className="table-heading">
          <div><h2>Latest submissions</h2><p>The most recent doctors added by your MRs.</p></div>
          <button className="button button-secondary button-sm" onClick={() => go('Doctor Submissions')}>View all</button>
        </div>
        {recent.length ? (
          <ul className="recent-list">
            {recent.map((s) => (
              <li key={s.id}>
                <span className="doctor-avatar">{initials(s.doctor)}</span>
                <span className="recent-main"><strong>{s.doctor}</strong><small>{s.specialization} · {s.city} · by {s.mrName}</small></span>
                <StatusBadge status={s.status} />
                <time>{formatDate(s.date)}</time>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No submissions yet" text="Create an MR link and share it — submissions will appear here." />
        )}
      </section>
    </>
  )
}

async function attempt(fn: () => Promise<unknown>, notify: (m: string) => void, ok: string) {
  try {
    await fn()
    notify(ok)
    return true
  } catch (e) {
    notify(e instanceof Error ? e.message : 'Something went wrong.')
    return false
  }
}

/* ---------- Medical Representatives ---------- */

function RepsTab({ reps, orgName, notify }: { reps: MedicalRep[]; orgName: string; notify: (m: string) => void }) {
  const [adding, setAdding] = useState(false)

  const copy = async (rep: MedicalRep) => {
    await navigator.clipboard.writeText(mrLink(rep.token))
    notify(`Link copied for ${rep.name}`)
  }
  const whatsapp = (rep: MedicalRep) => {
    const text = `Hi ${rep.name.split(' ')[0]}, please use this link to submit doctor details for ${orgName} letterheads: ${mrLink(rep.token)}`
    window.open(`https://wa.me/${rep.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
  const toggle = (rep: MedicalRep) => {
    attempt(() => updateRep(rep.id, { active: !rep.active }), notify, rep.active ? `Link disabled for ${rep.name}` : `Link enabled for ${rep.name}`)
  }
  const regenerate = (rep: MedicalRep) => {
    if (!window.confirm(`Create a new link for ${rep.name}? The old link will stop working.`)) return
    attempt(() => updateRep(rep.id, { resetLink: true }), notify, `New link created for ${rep.name}`)
  }

  return (
    <section className="panel simple-panel">
      <div className="table-heading">
        <div><h2>Medical representatives</h2><p>Each MR gets a personal link. Share it — anything they submit lands in Doctor Submissions.</p></div>
        <button className="button button-primary button-sm" onClick={() => setAdding(true)}><UserPlus aria-hidden="true" /> Add MR</button>
      </div>
      {reps.length ? (
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>MR</th><th>Region</th><th>Personal link</th><th>Doctors</th><th>Link status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {reps.map((rep) => (
                <tr key={rep.id} className={rep.active ? '' : 'row-muted'}>
                  <td><div className="doctor-cell"><span className="doctor-avatar">{initials(rep.name)}</span><span><strong>{rep.name}</strong><small>{rep.phone}</small></span></div></td>
                  <td>{rep.region}</td>
                  <td><code className="link-chip">/mr/{rep.token}</code></td>
                  <td><strong>{rep.submissions ?? 0}</strong></td>
                  <td>
                    <label className="switch">
                      <input type="checkbox" checked={rep.active} onChange={() => toggle(rep)} aria-label={`Link active for ${rep.name}`} />
                      <span />
                      <em>{rep.active ? 'Active' : 'Disabled'}</em>
                    </label>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="button button-secondary button-sm" onClick={() => copy(rep)} disabled={!rep.active}><Copy aria-hidden="true" /> Copy</button>
                      <button className="button button-whatsapp button-sm" onClick={() => whatsapp(rep)} disabled={!rep.active}><MessageCircle aria-hidden="true" /> WhatsApp</button>
                      <a className="icon-button" href={`/mr/${rep.token}`} target="_blank" rel="noreferrer" aria-label={`Open ${rep.name}'s form`} title="Open form"><ExternalLink aria-hidden="true" /></a>
                      <button className="text-button" onClick={() => regenerate(rep)}>Reset link</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No MRs yet" text="Add your first medical representative to generate their link." />
      )}
      {adding && <AddRepModal onClose={() => setAdding(false)} notify={notify} />}
    </section>
  )
}

function AddRepModal({ onClose, notify }: { onClose: () => void; notify: (m: string) => void }) {
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const v = new FormData(event.currentTarget)
    const name = String(v.get('name')).trim()
    setBusy(true)
    const ok = await attempt(() => createRep({ name, phone: String(v.get('phone')).trim(), region: String(v.get('region')).trim() }), notify, `${name} added — link ready to share`)
    setBusy(false)
    if (ok) onClose()
  }
  return (
    <div className="modal-scrim" onClick={onClose}>
      <form className="modal" onSubmit={submit} onClick={(e) => e.stopPropagation()} aria-label="Add medical representative">
        <div className="modal-head"><h2>Add medical representative</h2><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button></div>
        <label className="portal-field"><span>Full name <em>*</em></span><input name="name" required placeholder="e.g. Rohan Kulkarni" autoFocus /></label>
        <label className="portal-field"><span>WhatsApp number <em>*</em></span><input name="phone" required type="tel" inputMode="tel" placeholder="+91 98450 12345" pattern="[+0-9 ]{10,16}" /></label>
        <label className="portal-field"><span>Region / territory <em>*</em></span><input name="region" required placeholder="e.g. Bengaluru" /></label>
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}><Plus aria-hidden="true" /> {busy ? 'Adding…' : 'Add & create link'}</button></div>
      </form>
    </div>
  )
}

/* ---------- Doctor Submissions ---------- */

function SubmissionsTab({ subs, reps, notify }: { subs: DoctorSubmission[]; reps: MedicalRep[]; notify: (m: string) => void }) {
  const [query, setQuery] = useState('')
  const [mr, setMr] = useState('')
  const [city, setCity] = useState('')
  const [status, setStatus] = useState('')
  const [range, setRange] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const cities = useMemo(() => [...new Set(subs.map((s) => s.city))].sort(), [subs])
  const rows = useMemo(() => {
    const q = query.toLowerCase()
    return [...subs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((s) => (!q || [s.doctor, s.clinic, s.city, s.id, s.mrName, s.phone].some((v) => v.toLowerCase().includes(q)))
        && (!mr || s.mrId === mr)
        && (!city || s.city === city)
        && (!status || s.status === status)
        && (!range || daysAgo(s.date) <= Number(range)))
  }, [subs, query, mr, city, status, range])
  const filtered = Boolean(query || mr || city || status || range)
  const open = subs.find((s) => s.id === openId) ?? null

  const setSubStatus = (id: string, next: SubmissionStatus) => {
    attempt(() => setSubmissionStatus(id, next), notify, `Marked as ${next}`)
  }

  return (
    <section className="panel submissions-panel">
      <div className="table-heading">
        <div><div className="table-title-line"><h2>Doctor submissions</h2><span className="count-pill">{subs.length}</span></div><p>Everything your MRs have submitted. Click a row to see full details.</p></div>
        <button className="button button-secondary button-sm" onClick={() => exportCsv(rows)} disabled={!rows.length}><Download aria-hidden="true" /> Export CSV</button>
      </div>
      <div className="filter-toolbar">
        <label className="table-search"><Search aria-hidden="true" /><input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search submissions" placeholder="Search doctor, clinic, city, phone..." /></label>
        <div className="filter-selects">
          <Select label="MR" value={mr} onChange={setMr} options={reps.map((r) => [r.id, r.name])} all="All MRs" />
          <Select label="City" value={city} onChange={setCity} options={cities.map((c) => [c, c])} all="All cities" />
          <Select label="Status" value={status} onChange={setStatus} options={[['New', 'New'], ['Reviewed', 'Reviewed']]} all="Any status" />
          <Select label="Date" value={range} onChange={setRange} options={[['7', 'Last 7 days'], ['30', 'Last 30 days']]} all="Any date" />
        </div>
        {filtered && <button className="clear-filters" onClick={() => { setQuery(''); setMr(''); setCity(''); setStatus(''); setRange('') }}>Clear filters</button>}
      </div>
      <div className="table-scroll">
        <table className="data-table submissions-table">
          <thead><tr><th>Doctor</th><th>Specialization</th><th>Clinic</th><th>Order</th><th>Location</th><th>MR</th><th>Submitted</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="clickable-row" onClick={() => setOpenId(s.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpenId(s.id)}>
                <td><div className="doctor-cell"><span className="doctor-avatar">{initials(s.doctor)}</span><span><strong>{s.doctor}</strong><small>{s.id} · {s.degree}</small></span></div></td>
                <td>{s.specialization}</td>
                <td>{s.clinic}</td>
                <td><span className="cell-primary"><b className="size-tag">{s.paperSize ?? 'A4'}</b>{s.pads} pad{s.pads > 1 ? 's' : ''}</span><small className={`cell-secondary ${s.filesQty ? 'has-files' : ''}`}>{s.filesQty ? `+ ${s.filesQty} patient files` : 'Letterhead only'}</small></td>
                <td><span className="cell-primary">{s.city}</span><small className="cell-secondary">{s.state}</small></td>
                <td>{s.mrName}</td>
                <td className="date-cell">{formatDate(s.date)}</td>
                <td><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (filtered
          ? <EmptyState title="No matching submissions" text="Try a different search or clear the filters." />
          : <EmptyState title="No submissions yet" text="Share an MR link — submitted doctors will show up here." />)}
      </div>
      <div className="table-pagination"><span>Showing <strong>{rows.length}</strong> of <strong>{subs.length}</strong> submissions</span></div>
      {open && <SubmissionDrawer sub={open} onClose={() => setOpenId(null)} onStatus={setSubStatus} />}
    </section>
  )
}

function SubmissionDrawer({ sub, onClose, onStatus }: { sub: DoctorSubmission; onClose: () => void; onStatus: (id: string, s: SubmissionStatus) => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [onClose])
  const rows: [string, string][] = [
    ['Qualification', sub.degree], ['Specialization', sub.specialization], ['Registration no.', sub.registration],
    ['Hospital / clinic', sub.clinic], ['Address', [sub.address, sub.city, sub.state, sub.pin].filter(Boolean).join(', ')],
    ['Phone', sub.phone || '—'], ['Timings', sub.timings || '—'], ['Design', ALL_DESIGNS.find((d) => d.id === sub.design)?.name ?? 'Heritage'], ['Paper size', sub.paperSize ?? 'A4'], ['Pads', `${sub.pads} × ${sub.sheetsPerPad} sheets`], ['Patient files', sub.filesQty ? `${sub.filesQty} files` : 'None'], ['Letterhead file', sub.letterheadFile || 'Not uploaded'],
    ['Instructions', sub.instructions || '—'], ['Submitted by', sub.mrName], ['Submitted on', formatDate(sub.date)],
  ]
  return (
    <div className="drawer-scrim" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label={`${sub.doctor} details`}>
        <div className="modal-head">
          <div className="doctor-cell"><span className="doctor-avatar">{initials(sub.doctor)}</span><span><strong>{sub.doctor}</strong><small>{sub.id}</small></span></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
        </div>
        <div className="drawer-preview">
          <div className="lh-frame"><Letterhead design={sub.design} data={sub} /></div>
          <p>Letterhead preview as chosen by {sub.mrName}</p>
        </div>
        <div className="drawer-print">
          <div><small>Print size</small><strong>{sub.paperSize ?? 'A4'}</strong><span>{PAPER_SIZES.find((p) => p.id === (sub.paperSize ?? 'A4'))?.mm}</span></div>
          <div><small>Quantity</small><strong>{sub.pads} pad{sub.pads > 1 ? 's' : ''}</strong><span>{sub.pads * sub.sheetsPerPad} sheets</span></div>
          <div><small>Clinic logo</small>{sub.logo ? <a href={sub.logo} download={`${sub.id}-logo`}><img src={sub.logo} alt="" />Download</a> : <span>Not provided</span>}</div>
        </div>
        <div className="drawer-file">
          <div className="drawer-file-head">
            <strong>Patient file</strong>
            <span className={sub.filesQty ? 'drawer-file-qty' : 'drawer-file-none'}>{sub.filesQty ? `${sub.filesQty} copies` : 'Not ordered'}</span>
          </div>
          {sub.filesQty ? (
            <div className="drawer-file-pages">
              {FILE_PAGES.map((pg) => (
                <figure key={pg.id}><div className="lh-frame"><PatientFile design={sub.design} page={pg.id} data={sub} /></div><figcaption>{pg.name}</figcaption></figure>
              ))}
            </div>
          ) : <p className="drawer-file-empty">The MR ordered letterheads only for this doctor.</p>}
        </div>
        <dl className="detail-list">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {sub.fileUrl && <a className="button button-secondary" href={sub.fileUrl} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" /> View uploaded letterhead</a>}
        <div className="drawer-actions">
          <StatusBadge status={sub.status} />
          {sub.status === 'New'
            ? <button className="button button-primary" onClick={() => onStatus(sub.id, 'Reviewed')}><CheckCircle2 aria-hidden="true" /> Mark as reviewed</button>
            : <button className="button button-secondary" onClick={() => onStatus(sub.id, 'New')}>Mark as new</button>}
        </div>
      </aside>
    </div>
  )
}

/* ---------- Shared ---------- */

function Select({ label, value, onChange, options, all }: { label: string; value: string; onChange: (v: string) => void; options: string[][]; all: string }) {
  return (
    <label className="filter-select">
      <span className="sr-only">Filter by {label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}><option value="">{all}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
      <ChevronDown aria-hidden="true" />
    </label>
  )
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-table-state"><span className="empty-icon"><Search aria-hidden="true" /></span><strong>{title}</strong><p>{text}</p></div>
}

/* ---------- Profile ---------- */

function ProfileTab({ me, reps, subs, onLogout, notify }: {
  me: Me
  reps: MedicalRep[]
  subs: DoctorSubmission[]
  onLogout: () => void
  notify: (m: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const v = new FormData(event.currentTarget)
    const get = (k: string) => String(v.get(k) ?? '').trim()
    setBusy(true)
    const ok = await attempt(() => updateProfile({ name: get('name'), phone: get('phone'), city: get('city'), orgName: get('orgName') }), notify, 'Profile updated')
    setBusy(false)
    if (ok) setEditing(false)
  }

  const details: [string, string][] = [
    ['Full name', me.name], ['Email', me.email], ['Phone', me.phone],
    ['Role', me.role], ['Company', me.orgName], ['City', me.city],
  ]

  return (
    <div className="profile-layout">
      <section className="panel profile-hero">
        {me.avatarUrl ? <img className="profile-big-avatar" src={me.avatarUrl} alt="" referrerPolicy="no-referrer" /> : <span className="profile-big-avatar">{initials(me.name)}</span>}
        <div className="profile-hero-copy">
          <h2>{me.name}</h2>
          <p>{me.role} · {me.orgName}</p>
          <div className="profile-stats">
            <span><strong>{reps.length}</strong> MRs</span>
            <span><strong>{subs.length}</strong> submissions</span>
            <span>Signed in {new Date(me.sessionCreatedAt.replace(' ', 'T') + 'Z').toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
        <button className="button button-danger" onClick={onLogout}><LogOut aria-hidden="true" /> Log out</button>
      </section>

      <section className="panel simple-panel">
        <div className="table-heading">
          <div><h2>Account details</h2><p>Your contact information and company name.</p></div>
          {!editing && <button className="button button-secondary button-sm" onClick={() => setEditing(true)}>Edit</button>}
        </div>
        {editing ? (
          <form className="profile-form" onSubmit={submit}>
            <label className="portal-field"><span>Full name <em>*</em></span><input name="name" required defaultValue={me.name} /></label>
            <label className="portal-field"><span>Email (from Google)</span><input name="email" type="email" disabled defaultValue={me.email} /></label>
            <label className="portal-field"><span>Phone</span><input name="phone" type="tel" defaultValue={me.phone} /></label>
            <label className="portal-field"><span>City</span><input name="city" defaultValue={me.city} /></label>
            <label className="portal-field"><span>Company name <em>*</em></span><input name="orgName" required defaultValue={me.orgName} /></label>
            <div className="modal-actions profile-form-actions">
              <button type="button" className="button button-secondary" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={busy}><Save aria-hidden="true" /> {busy ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        ) : (
          <dl className="detail-list profile-details">{details.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val || '—'}</dd></div>)}</dl>
        )}
      </section>

      <section className="panel simple-panel">
        <div className="table-heading">
          <div><h2>Sign-in</h2><p>Your account is secured by Google.</p></div>
        </div>
        <div className="profile-security">
          <span className="metric-icon metric-icon-slate"><KeyRound aria-hidden="true" /></span>
          <div><strong>Google account</strong><small>{me.email}</small></div>
        </div>
      </section>
    </div>
  )
}

export function AdminDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('Overview')
  const [navOpen, setNavOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [reps, repsReady] = useReps()
  const [subs, subsReady] = useSubmissions()
  const [me, meReady] = useMe()
  const clearToast = useCallback(() => setToast(''), [])
  const pending = subs.filter((s) => s.status === 'New').length

  useEffect(() => {
    if (meReady && !me) router.replace('/')
  }, [meReady, me, router])

  const go = (next: Tab) => { setTab(next); setNavOpen(false) }
  const handleLogout = async () => { await logout().catch(() => {}); router.replace('/') }

  if (!meReady || !me) return <div className="auth-loading">Loading…</div>
  const profile = me

  return (
    <div className="admin-app">
      <aside id="admin-sidebar" className={`admin-sidebar ${navOpen ? 'sidebar-open' : ''}`}>
        <BrandMark />
        <button type="button" className="mobile-sidebar-close icon-button" onClick={() => setNavOpen(false)} aria-label="Close navigation"><X aria-hidden="true" /></button>
        <div className="workspace-select">
          <span className="workspace-avatar">{initials(me.orgName)}</span>
          <span className="workspace-copy"><strong>{me.orgName}</strong><small>Company workspace</small></span>
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {tabs.map((t) => (
            <button key={t.label} className={`nav-link ${tab === t.label ? 'nav-link-active' : ''}`} onClick={() => go(t.label)} aria-current={tab === t.label ? 'page' : undefined}>
              <t.icon aria-hidden="true" /><span>{t.label}</span>
              {t.label === 'Doctor Submissions' && pending > 0 && <span className="nav-count">{pending}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-profile">
          <button className={`sidebar-profile-card ${tab === 'Profile' ? 'is-active' : ''}`} onClick={() => go('Profile')} aria-label="Open profile">
            {me.avatarUrl ? <img className="profile-avatar" src={me.avatarUrl} alt="" referrerPolicy="no-referrer" /> : <span className="profile-avatar">{initials(profile.name)}</span>}
            <span className="profile-copy"><strong>{profile.name}</strong><small>{profile.email}</small></span>
          </button>
          <button className="sidebar-logout" onClick={handleLogout}><LogOut aria-hidden="true" /> Log out</button>
        </div>
      </aside>
      {navOpen && <button className="sidebar-scrim" onClick={() => setNavOpen(false)} aria-label="Close navigation" />}

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="mobile-menu-button icon-button" onClick={() => setNavOpen(!navOpen)} aria-expanded={navOpen} aria-controls="admin-sidebar" aria-label="Open navigation"><Menu aria-hidden="true" /></button>
          <div className="breadcrumb"><span>{me.orgName}</span><span className="breadcrumb-separator">/</span><strong>{tab}</strong></div>
          <button className="topbar-profile" onClick={() => go('Profile')} aria-label="Open profile" title={profile.name}>{me.avatarUrl ? <img src={me.avatarUrl} alt="" referrerPolicy="no-referrer" /> : initials(profile.name)}</button>
        </header>

        <main className="dashboard-content">
          <div className="dashboard-heading-row">
            <div>
              <h1>{tab}</h1>
              <p className="page-subtitle">
                {tab === 'Overview' && 'A quick look at doctor submissions from your field team.'}
                {tab === 'Medical Representatives' && 'Create and share personal submission links.'}
                {tab === 'Doctor Submissions' && 'Review, filter and export submitted doctor details.'}
                {tab === 'Profile' && 'Your account details and sign-in.'}
              </p>
            </div>
            {(tab === 'Overview' || tab === 'Doctor Submissions') && <button className="button button-primary" onClick={() => go('Medical Representatives')}><Link2 aria-hidden="true" /> Share MR link</button>}
          </div>

          {!(repsReady && subsReady) ? <div className="panel simple-panel loading-block">Loading…</div> : (
            <>
              {tab === 'Overview' && <Overview subs={subs} reps={reps} go={go} />}
              {tab === 'Medical Representatives' && <RepsTab reps={reps} orgName={me.orgName} notify={setToast} />}
              {tab === 'Doctor Submissions' && <SubmissionsTab subs={subs} reps={reps} notify={setToast} />}
              {tab === 'Profile' && <ProfileTab me={me} reps={reps} subs={subs} onLogout={handleLogout} notify={setToast} />}
            </>
          )}
        </main>
      </div>
      <Toast message={toast} onDone={clearToast} />
    </div>
  )
}
