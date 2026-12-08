import { db, handle, HttpError, id, json, mapRep, readJson, requireUser, str, token } from '@/lib/server/core'

export const GET = handle(async () => {
  const user = await requireUser()
  const { results } = await (await db())
    .prepare(
      `SELECT r.*, (SELECT COUNT(*) FROM submissions s WHERE s.rep_id = r.id) AS sub_count
       FROM reps r WHERE r.org_id = ? ORDER BY r.created_at ASC`,
    )
    .bind(user.orgId)
    .all<Record<string, unknown>>()
  return json({ reps: results.map((r) => mapRep(r, Number(r.sub_count))) })
})

export const POST = handle(async (req: Request) => {
  const user = await requireUser()
  const body = await readJson(req)
  const name = str(body.name, 120)
  if (!name) throw new HttpError(400, 'MR name is required.')
  const repId = id('mr')
  const row = await (await db())
    .prepare('INSERT INTO reps (id, org_id, name, phone, region, token) VALUES (?, ?, ?, ?, ?, ?) RETURNING *')
    .bind(repId, user.orgId, name, str(body.phone, 30), str(body.region, 80), token())
    .first<Record<string, unknown>>()
  return json({ rep: mapRep(row!) }, 201)
})
