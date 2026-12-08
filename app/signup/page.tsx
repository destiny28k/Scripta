import { LoginPage } from '@/components/login-page'

export const metadata = { title: 'Create your workspace | Scripta' }

export default function Signup() {
  return <LoginPage initialMode="signup" />
}
