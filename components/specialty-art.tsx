/** Single-weight line sketches that represent each specialty. Stroke uses currentColor. */
const ART: Record<string, React.ReactNode> = {
  Cardiology: (
    <>
      <path d="M32 54C18 44 8 35 8 24c0-8 6-13 13-13 5 0 9 3 11 7 2-4 6-7 11-7 7 0 13 5 13 13 0 11-10 20-24 30z" />
      <path d="M27 13c0-5 4-8 8-8M36 12c1-4 5-6 8-5" />
      <path d="M12 31h9l3-7 4 15 4-13 3 6h17" />
    </>
  ),
  ENT: (
    <>
      <path d="M37 9C25 8 15 16 15 28c0 6 4 9 6 13 2 5 0 11 6 14 5 2 10-2 10-6" />
      <path d="M37 9c11 1 16 11 13 20-2 6-9 7-10 13" />
      <path d="M25 27c0-7 8-9 12-5 3 4-1 9-5 9-3 0-3 4-1 6" />
      <path d="M55 22a12 12 0 0 1 0 16M59 17a19 19 0 0 1 0 26" />
    </>
  ),
  'General Medicine': (
    <>
      <path d="M19 9v13a13 13 0 0 0 26 0V9" />
      <path d="M15 9h8M41 9h8" />
      <path d="M32 35v5c0 9 6 13 12 13s9-5 9-11v-3" />
      <circle cx="53" cy="33" r="6" />
      <circle cx="53" cy="33" r="2" />
    </>
  ),
  Neurology: (
    <>
      <path d="M32 13c-6-4-16-2-17 6-6 2-6 12-1 15-2 7 4 13 11 11 3 5 7 4 7 4" />
      <path d="M32 13c6-4 16-2 17 6 6 2 6 12 1 15 2 7-4 13-11 11-3 5-7 4-7 4" />
      <path d="M32 13v36M32 49v8" />
      <path d="M19 23c4-2 6 2 9 0M17 32c4 2 7-2 10 1M45 23c-4-2-6 2-9 0M47 32c-4 2-7-2-10 1M23 40c2-2 5 0 6-2M41 40c-2-2-5 0-6-2" />
    </>
  ),
  Orthopaedics: (
    <>
      <rect x="25" y="5" width="15" height="7" rx="3" />
      <rect x="23" y="16" width="16" height="8" rx="3" />
      <rect x="22" y="28" width="17" height="8" rx="3" />
      <rect x="23" y="40" width="17" height="8" rx="3" />
      <rect x="25" y="52" width="16" height="7" rx="3" />
      <path d="M40 8h5M39 20h7M39 32h8M40 44h7M41 55h5M25 8h-4M23 20h-5M22 32h-6M23 44h-5" />
    </>
  ),
  Paediatrics: (
    <>
      <circle cx="32" cy="32" r="16" />
      <path d="M30 16c-3-5 4-8 5-3" />
      <circle cx="15" cy="32" r="3" />
      <circle cx="49" cy="32" r="3" />
      <path d="M25 30q2-2 4 0M35 30q2-2 4 0M27 38q5 4 10 0" />
      <path d="M52 9l1.5 3 3 .5-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.5z" />
    </>
  ),
  Gynaecology: (
    <>
      <path d="M32 21c-6 0-10 4-10 10 0 8 6 12 8 14v8h4v-8c2-2 8-6 8-14 0-6-4-10-10-10z" />
      <path d="M22 27c-6-4-11-2-13-8M42 27c6-4 11-2 13-8" />
      <circle cx="12" cy="29" r="3" />
      <circle cx="52" cy="29" r="3" />
      <path d="M7 17l2 2M10 15l1 3M57 17l-2 2M54 15l-1 3" />
    </>
  ),
  Dermatology: (
    <>
      <path d="M6 24c5-4 9 3 13 0s8 3 13 0 9 3 13 0 9 3 13 0" />
      <path d="M6 36h52M6 48h52" />
      <path d="M30 24V9M34 24l4-13" />
      <path d="M30 24v13c0 3 4 3 4 0V24" />
      <circle cx="18" cy="42" r="2" />
      <circle cx="46" cy="42" r="2" />
    </>
  ),
  Psychiatry: (
    <>
      <path d="M40 57V47c6-1 10-4 10-10l4-2-4-6C50 17 42 8 31 8 19 8 11 17 11 29c0 8 4 13 9 16v12" />
      <path d="M30 40V27" />
      <path d="M30 31c-6 0-8-6-8-8 6 0 8 4 8 8zM30 28c2-6 8-7 10-7 0 6-6 8-10 7z" />
    </>
  ),
  Other: (
    <>
      <path d="M32 6v52" />
      <path d="M38 14c-12 2-12 10-6 12s6 10 0 12-6 10 2 12" />
      <circle cx="39" cy="13" r="2" />
    </>
  ),
}

export const SPECIALTY_KEYS = Object.keys(ART)

export function SpecialtyArt({ specialty, className }: { specialty?: string; className?: string }) {
  const key = specialty && ART[specialty] ? specialty : specialty?.toLowerCase().includes('dent') ? 'Other' : 'General Medicine'
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ART[key]}
    </svg>
  )
}
