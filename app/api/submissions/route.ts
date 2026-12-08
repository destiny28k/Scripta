import { db, handle, json, mapSubmission, requireUser } from '@/lib/server/core'

export const GET = handle(async () => {
  const user = await requireUser()
  const { results } = await (await db())
    .prepare('SELECT * FROM submissions WHERE org_id = ? ORDER BY created_at DESC LIMIT 2000')
    .bind(user.orgId)
    .all<Record<string, unknown>>()
  return json({ submissions: results.map(mapSubmission) })
})
