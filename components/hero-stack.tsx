'use client'

import { useEffect, useState } from 'react'
import { Letterhead, type LetterheadData } from '@/components/letterhead-designs'

// Each design is shown for a different specialty, so the sketch changes as the stack shuffles.
const SHEETS: { design: string; name: string; data: LetterheadData }[] = [
  { design: 'vital', name: 'Vital', data: { doctor: 'Arjun Menon', degree: 'MBBS, MD, DM (Cardiology)', specialization: 'Cardiology', registration: 'KL-2009-03317', clinic: 'Menon Heart Centre', address: 'MG Road', city: 'Kochi', state: 'Kerala', pin: '682016', phone: '9847012345', timings: 'Mon–Sat · 10 AM – 1 PM, 5 – 8 PM' } },
  { design: 'sage', name: 'Sage', data: { doctor: 'Priya Nair', degree: 'MBBS, MS (ENT)', specialization: 'ENT', registration: 'KA-2013-11420', clinic: 'Clear Sound ENT Clinic', address: 'Indiranagar', city: 'Bengaluru', state: 'Karnataka', pin: '560038', phone: '9880123456', timings: 'Mon–Sat · 9 AM – 1 PM' } },
  { design: 'monarch', name: 'Monarch', data: { doctor: 'Vikram Sethi', degree: 'MBBS, MD, DM (Neurology)', specialization: 'Neurology', registration: 'DL-2007-00912', clinic: 'Sethi Neuro Care', address: 'Greater Kailash II', city: 'New Delhi', state: 'Delhi', pin: '110048', phone: '9810011223', timings: 'Mon–Fri · 11 AM – 3 PM' } },
  { design: 'aura', name: 'Aura', data: { doctor: 'Sneha Kulkarni', degree: 'MBBS, MD (Paediatrics)', specialization: 'Paediatrics', registration: 'MH-2015-20871', clinic: 'Little Steps Child Clinic', address: 'Baner Road', city: 'Pune', state: 'Maharashtra', pin: '411045', phone: '9822098765', timings: 'Mon–Sat · 10 AM – 2 PM' } },
  { design: 'studio', name: 'Studio', data: { doctor: 'Rahul Iyer', degree: 'MBBS, MS (Ortho)', specialization: 'Orthopaedics', registration: 'MH-2011-04412', clinic: 'Iyer Bone & Joint Care', address: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pin: '400050', phone: '9820011223', timings: 'Mon–Sat · 11 AM – 2 PM, 6 – 9 PM' } },
]

/** A fanned stack of letterheads that shuffles: the front sheet slides away and the next comes forward. */
export function HeroStack() {
  const [front, setFront] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => {
      if (!document.hidden) setFront((f) => (f + 1) % SHEETS.length)
    }, 3800)
    return () => window.clearInterval(t)
  }, [])

  return (
    <div className="hero-stage" aria-hidden="true">
      {SHEETS.map((s, i) => {
        const pos = (i - front + SHEETS.length) % SHEETS.length
        return (
          <figure key={s.design} className={`hero-sheet hs-pos-${pos}`}>
            <div className="lh-frame"><Letterhead design={s.design} data={s.data} /></div>
            <figcaption><span>No. {String(i + 1).padStart(2, '0')}</span> {s.name} · {s.data.specialization}</figcaption>
          </figure>
        )
      })}
      <div className="hs-dots">
        {SHEETS.map((s, i) => <i key={s.design} className={i === front ? 'on' : ''} />)}
      </div>
    </div>
  )
}
