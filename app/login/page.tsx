import { redirect } from 'next/navigation'

// Sign-in happens straight from the landing page; keep old /login links working.
export default function Login() {
  redirect('/')
}
