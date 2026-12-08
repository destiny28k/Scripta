import { redirect } from 'next/navigation'

// Accounts are created on first Google sign-in.
export default function Signup() {
  redirect('/login')
}
