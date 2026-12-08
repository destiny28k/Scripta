import { db, handle, json, readJson, requireUser, str } from '@/lib/server/core'

export const GET = handle(async () => {
  const user = await requireUser()
  return json({ user })
})

/** Update profile fields and company name. Email comes from Google and can't be changed here. */
export const PATCH = handle(async (req: Request) => {
  const user = await requireUser()
  const body = await readJson(req)
  const d = await db()
  const stmts = [
    d.prepare('UPDATE users SET name = ?, phone = ?, city = ? WHERE id = ?')
      .bind(str(body.name, 120) || user.name, str(body.phone, 30), str(body.city, 80), user.id),
  ]
  const orgName = str(body.orgName, 120)
  if (orgName) stmts.push(d.prepare('UPDATE orgs SET name = ? WHERE id = ?').bind(orgName, user.orgId))
  await d.batch(stmts)
  return json({ ok: true })
})
