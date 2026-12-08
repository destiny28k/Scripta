import { cookies } from 'next/headers'

// Mutable-header redirect so Next can attach Set-Cookie headers.
const redirect = (to: string, status = 302) => new Response(null, { status, headers: { Location: to } })
import { createSession, db, env, id } from '@/lib/server/core'

const OAUTH_COOKIE = 'scripta_oauth'

type GoogleClaims = {
  iss: string
  aud: string
  sub: string
  email?: string
  email_verified?: boolean
  name?: string
  picture?: string
  exp: number
}

function decodeJwtPayload(jwt: string): GoogleClaims {
  const part = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const json = new TextDecoder().decode(Uint8Array.from(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), '=')), (c) => c.charCodeAt(0)))
  return JSON.parse(json)
}

/** Google redirects here after consent. Exchanges the code, then signs the user in (creating a workspace on first login). */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const origin = url.origin
  const fail = (reason: string) => redirect(`${origin}/login?error=${reason}`, 302)

  const jar = await cookies()
  const saved = jar.get(OAUTH_COOKIE)?.value
  jar.delete({ name: OAUTH_COOKIE, path: '/api/auth/google' })
  if (url.searchParams.get('error')) return fail('cancelled')

  const code = url.searchParams.get('code')
  const [state, verifier] = saved?.split('.') ?? []
  if (!code || !state || state !== url.searchParams.get('state')) return fail('expired')

  const e = (await env()) as CloudflareEnv & { GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string }
  if (!e.GOOGLE_CLIENT_ID || !e.GOOGLE_CLIENT_SECRET) return fail('not_configured')

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: e.GOOGLE_CLIENT_ID,
        client_secret: e.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
        code_verifier: verifier,
      }),
    })
    if (!tokenRes.ok) {
      console.error('Google token exchange failed', tokenRes.status, await tokenRes.text())
      return fail('google')
    }
    const { id_token } = (await tokenRes.json()) as { id_token?: string }
    if (!id_token) return fail('google')

    // The ID token came straight from Google over TLS in exchange for our secret, so its claims can be trusted;
    // we still check audience, issuer, expiry and that the email is verified.
    const c = decodeJwtPayload(id_token)
    const issOk = c.iss === 'https://accounts.google.com' || c.iss === 'accounts.google.com'
    if (!issOk || c.aud !== e.GOOGLE_CLIENT_ID || c.exp * 1000 < Date.now() || !c.email || !c.email_verified) {
      console.error('Google ID token rejected', { iss: c.iss, audOk: c.aud === e.GOOGLE_CLIENT_ID, exp: c.exp, verified: c.email_verified })
      return fail('google')
    }

    const email = c.email.toLowerCase()
    const name = (c.name || email.split('@')[0]).slice(0, 120)
    const avatar = (c.picture || '').slice(0, 500)
    const d = await db()

    let user = await d.prepare('SELECT id FROM users WHERE google_sub = ?').bind(c.sub).first<{ id: string }>()
    if (!user) {
      // Link an existing account with the same email, if any.
      user = await d.prepare('SELECT id FROM users WHERE email = ?').bind(email).first<{ id: string }>()
      if (user) await d.prepare('UPDATE users SET google_sub = ? WHERE id = ?').bind(c.sub, user.id).run()
    }
    if (user) {
      await d.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').bind(avatar, user.id).run()
    } else {
      const orgId = id('org')
      const userId = id('usr')
      await d.batch([
        d.prepare('INSERT INTO orgs (id, name) VALUES (?, ?)').bind(orgId, `${name.split(' ')[0]}'s workspace`),
        d.prepare('INSERT INTO users (id, org_id, name, email, google_sub, avatar_url, password_hash, password_salt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(userId, orgId, name, email, c.sub, avatar, '', ''),
      ])
      user = { id: userId }
    }

    await createSession(user.id)
    return redirect(`${origin}/dashboard`, 302)
  } catch (err) {
    console.error('Google sign-in failed', err)
    return fail('google')
  }
}
