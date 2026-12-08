import { LegalPage } from '@/components/legal-page';

export const metadata = { title: 'Privacy Policy — Prescripta' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="8 December 2026">
      <h2>What we collect</h2>
      <p>When you sign in with Google we receive your name, email address and profile picture. We use them only to create and identify your Prescripta account. We do not access your Gmail, contacts, Drive or any other Google data.</p>
      <p>Your company adds medical representatives (name, phone, region). Representatives submit doctor details for letterheads: name, qualification, registration number, clinic address, phone and an optional letterhead file.</p>
      <h2>How we use it</h2>
      <p>Data is used only to show orders in your dashboard and to produce the letterheads you ordered. We do not sell data, show ads, or share it with third parties, except the infrastructure providers that host the service (Cloudflare).</p>
      <h2>Storage and security</h2>
      <p>Data is stored on Cloudflare in your company's private workspace. Sessions use secure, HTTP-only cookies. Only signed-in members of your workspace can see its data.</p>
      <h2>Deletion</h2>
      <p>You can delete representatives and submissions from the dashboard at any time. To delete your whole account and workspace, email us and we will remove it within 30 days.</p>
    </LegalPage>
  );
}
