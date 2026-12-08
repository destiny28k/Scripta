import { createSession, db, handle, hashPassword, HttpError, id, json, readJson, str } from '@/lib/server/core'

export const POST = handle(async (req: Request) => {
  const body = await readJson(req)
  const orgName = str(body.orgName, 120)
  const name = str(body.name, 120)
  const email = str(body.email, 200).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''

  if (!orgName || !name) throw new HttpError(400, 'Company name and your name are required.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Please enter a valid email address.')
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters.')

  const d = await db()
  const exists = await d.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()
  if (exists) throw new HttpError(409, 'An account with this email already exists. Please sign in.')

  const orgId = id('org')
  const userId = id('usr')
  const { hash, salt } = await hashPassword(password)
  await d.batch([
    d.prepare('INSERT INTO orgs (id, name) VALUES (?, ?)').bind(orgId, orgName),
    d.prepare('INSERT INTO users (id, org_id, name, email, password_hash, password_salt) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(userId, orgId, name, email, hash, salt),
  ])
  await createSession(userId)
  return json({ ok: true }, 201)
})
