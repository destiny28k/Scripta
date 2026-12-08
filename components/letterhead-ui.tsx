'use client'

import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import type { SubmissionStatus } from '@/lib/letterhead-data'

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><i />{status}</span>
}

export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDone, 2600)
    return () => clearTimeout(timer)
  }, [message, onDone])
  if (!message) return null
  return <div className="toast" role="status"><CheckCircle2 aria-hidden="true" />{message}</div>
}

export const PRODUCT_NAME = 'Prescripta'

export function BrandMark({ sub = 'by Tatva Creative' }: { sub?: string }) {
  return (
    <span className="brand-lockup">
      <img className="brand-logo" src="/icon.svg" alt="" width={34} height={34} />
      <span className="brand-copy brand-copy-v3"><strong>{PRODUCT_NAME}</strong><small>{sub}</small></span>
    </span>
  )
}
