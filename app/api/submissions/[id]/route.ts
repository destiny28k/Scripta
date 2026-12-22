import { db, env, handle, HttpError, json, readJson, requireUser } from '@/lib/server/core'

type Ctx = { params: Promise<{ id: string }> }

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const { id } = await ctx.params
  const body = await readJson(req)
  if (body.status !== 'New' && body.status !== 'Reviewed') throw new HttpError(400, 'Invalid status.')
  const res = await (await db())
    .prepare('UPDATE submissions SET status = ? WHERE id = ? AND org_id = ?')
    .bind(body.status, id, user.orgId)
    .run()
  if (!res.meta.changes) throw new HttpError(404, 'Submission not found.')
  return json({ ok: true })
})

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const { id } = await ctx.params
  const d = await db()
  const row = await d.prepare('SELECT file_key FROM submissions WHERE id = ? AND org_id = ?').bind(id, user.orgId).first<{ file_key: string | null }>()
  if (!row) throw new HttpError(404, 'Submission not found.')
  if (row.file_key) await ((await env()).FILES as R2Bucket | undefined)?.delete(row.file_key)
  await d.batch([
    d.prepare('DELETE FROM submission_logos WHERE submission_id = ?').bind(id),
    d.prepare('DELETE FROM submissions WHERE id = ? AND org_id = ?').bind(id, user.orgId),
  ])
  return json({ ok: true })
})
