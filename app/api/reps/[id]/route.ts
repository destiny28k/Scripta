import { db, handle, HttpError, json, mapRep, readJson, requireUser, str, token } from '@/lib/server/core'

type Ctx = { params: Promise<{ id: string }> }

/** Body: { active?: boolean, resetLink?: true, name?, phone?, region? } */
export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const { id } = await ctx.params
  const body = await readJson(req)
  const d = await db()
  const rep = await d.prepare('SELECT * FROM reps WHERE id = ? AND org_id = ?').bind(id, user.orgId).first<Record<string, unknown>>()
  if (!rep) throw new HttpError(404, 'MR not found.')

  const next = {
    name: str(body.name, 120) || String(rep.name),
    phone: typeof body.phone === 'string' ? str(body.phone, 30) : String(rep.phone),
    region: typeof body.region === 'string' ? str(body.region, 80) : String(rep.region),
    active: typeof body.active === 'boolean' ? (body.active ? 1 : 0) : Number(rep.active),
    token: body.resetLink === true ? token() : String(rep.token),
  }
  const row = await d
    .prepare('UPDATE reps SET name = ?, phone = ?, region = ?, active = ?, token = ? WHERE id = ? AND org_id = ? RETURNING *')
    .bind(next.name, next.phone, next.region, next.active, next.token, id, user.orgId)
    .first<Record<string, unknown>>()
  return json({ rep: mapRep(row!) })
})

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const { id } = await ctx.params
  await (await db()).prepare('DELETE FROM reps WHERE id = ? AND org_id = ?').bind(id, user.orgId).run()
  return json({ ok: true })
})
