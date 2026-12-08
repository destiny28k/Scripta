import { MRPortal } from '@/components/mr-portal'

export default async function MRLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <MRPortal token={token} />
}
