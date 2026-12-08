import { cookies } from 'next/headers'

// Mutable-header redirect so Next can attach Set-Cookie headers.
const redirect = (to: string, status = 302) => new Response(null, { status, headers: { Location: to } })
import { env } from '@/lib/server/core'

const OAUTH_COOKIE = 'scripta_oauth'

function b64url(bytes: ArrayBuffer | Uint8Array) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Starts Google sign-in: redirects to Google's consent screen (OAuth 2.0 + PKCE). */
export async function GET(req: Request) {
  const { GOOGLE_CLIENT_ID } = (await env()) as CloudflareEnv & { GOOGLE_CLIENT_ID?: string }
  const origin = new URL(req.url).origin
  if (!GOOGLE_CLIENT_ID) return redirect(`${origin}/login?error=not_configured`, 302)

  const state = b64url(crypto.getRandomValues(new Uint8Array(24)))
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))

  ;(await cookies()).set(OAUTH_COOKIE, `${state}.${verifier}`, {
    httpOnly: true, secure: origin.startsWith('https'), sameSite: 'lax', path: '/api/auth/google', maxAge: 600,
  })

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, 302)
}
