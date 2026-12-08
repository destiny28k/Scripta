import { Suspense } from 'react'
import { LoginPage } from '@/components/login-page'

export const metadata = { title: 'Sign in | Prescripta' }

export default function Login() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  )
}
