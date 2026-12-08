import { db, handle, hashPassword, HttpError, json, readJson, requireUser, str, verifyPassword } from '@/lib/server/core'

export const GET = handle(async () => {
  const user = await requireUser()
  return json({ user })
})

/** Update profile fields, company name, or password. */
export const PATCH = handle(async (req: Request) => {
  const user = await requireUser()
  const body = await readJson(req)
  const d = await db()

  if (typeof body.newPassword === 'string') {
    const row = await d.prepare('SELECT password_hash, password_salt FROM users WHERE id = ?').bind(user.id)
      .first<{ password_hash: string; password_salt: string }>()
    if (!row || !(await verifyPassword(String(body.currentPassword ?? ''), row.password_hash, row.password_salt))) {
      throw new HttpError(400, 'Current password is incorrect.')
    }
    if (body.newPassword.length < 8) throw new HttpError(400, 'New password must be at least 8 characters.')
    const { hash, salt } = await hashPassword(body.newPassword)
    await d.batch([
      d.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').bind(hash, salt, user.id),
    ])
    return json({ ok: true })
  }

  const name = str(body.name, 120) || user.name
  const email = (str(body.email, 200) || user.email).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Please enter a valid email address.')
  if (email !== user.email) {
    const taken = await d.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').bind(email, user.id).first()
    if (taken) throw new HttpError(409, 'That email is already used by another account.')
  }
  const stmts = [
    d.prepare('UPDATE users SET name = ?, email = ?, phone = ?, city = ? WHERE id = ?')
      .bind(name, email, str(body.phone, 30), str(body.city, 80), user.id),
  ]
  const orgName = str(body.orgName, 120)
  if (orgName) stmts.push(d.prepare('UPDATE orgs SET name = ? WHERE id = ?').bind(orgName, user.orgId))
  await d.batch(stmts)
  return json({ ok: true })
})
