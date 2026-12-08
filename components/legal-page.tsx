import Link from 'next/link';
import type { ReactNode } from 'react';

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '56px 24px 80px', fontFamily: 'var(--font-montserrat), system-ui, sans-serif', color: '#1c2230', lineHeight: 1.7, fontSize: 15 }}>
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#0f2a4a', fontWeight: 700, textDecoration: 'none' }}>
        <img src="/icon.svg" alt="" width={28} height={28} /> Prescripta
      </Link>
      <h1 style={{ fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: 44, fontWeight: 600, margin: '36px 0 4px' }}>{title}</h1>
      <p style={{ color: '#6b7280', marginTop: 0 }}>Last updated {updated}</p>
      {children}
      <p style={{ marginTop: 48, color: '#6b7280' }}>Prescripta is made by Tatva Creative. Questions: shahbaz.khans976@gmail.com</p>
    </main>
  );
}
