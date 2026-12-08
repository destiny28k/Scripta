import { LegalPage } from '@/components/legal-page';

export const metadata = { title: 'Terms of Service — Prescripta' };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="8 December 2026">
      <h2>The service</h2>
      <p>Prescripta lets pharma companies collect doctor details from their field representatives and preview letterheads before printing. By signing in you agree to these terms.</p>
      <h2>Your responsibilities</h2>
      <p>You are responsible for the accuracy of the details your team submits, for having the doctor's consent to print their information, and for keeping representative links private. Do not use Prescripta for unlawful purposes.</p>
      <h2>Availability</h2>
      <p>We work to keep Prescripta available but provide it "as is", without warranties. We are not liable for indirect losses arising from use of the service.</p>
      <h2>Termination</h2>
      <p>You may stop using Prescripta at any time. We may suspend accounts that misuse the service.</p>
      <h2>Changes</h2>
      <p>We may update these terms; the date above shows the latest version.</p>
    </LegalPage>
  );
}
