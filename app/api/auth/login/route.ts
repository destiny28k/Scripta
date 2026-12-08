import { createSession, db, handle, HttpError, json, readJson, str, verifyPassword } from '@/lib/server/core'

export const POST = handle(async (req: Request) => {
  const body = await readJson(req)
  const email = str(body.email, 200).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  if (!email || !password) throw new HttpError(400, 'Email and password are required.')

  const user = await (await db())
    .prepare('SELECT id, password_hash, password_salt FROM users WHERE email = ?')
    .bind(email)
    .first<{ id: string; password_hash: string; password_salt: string }>()
  if (!user || !(await verifyPassword(password, user.password_hash, user.password_salt))) {
    throw new HttpError(401, 'Incorrect email or password.')
  }
  await createSession(user.id)
  return json({ ok: true })
})
