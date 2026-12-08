import { db, handle, HttpError, json, mapSubmission } from '@/lib/server/core'

type Ctx = { params: Promise<{ token: string }> }

/** Public: what the MR link page needs. No login — the token is the credential. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { token } = await ctx.params
  const d = await db()
  const rep = await d
    .prepare('SELECT r.id, r.name, r.active, o.name AS org_name FROM reps r JOIN orgs o ON o.id = r.org_id WHERE r.token = ?')
    .bind(token)
    .first<{ id: string; name: string; active: number; org_name: string }>()
  if (!rep) throw new HttpError(404, 'invalid')
  if (!rep.active) return json({ status: 'disabled', orgName: rep.org_name })

  const { results } = await d
    .prepare('SELECT * FROM submissions WHERE rep_id = ? ORDER BY created_at DESC LIMIT 20')
    .bind(rep.id)
    .all<Record<string, unknown>>()
  // Only what the MR needs to see about their own submissions.
  const mine = results.map(mapSubmission).map(({ id, doctor, clinic, city, date }) => ({ id, doctor, clinic, city, date }))
  return json({ status: 'active', rep: { name: rep.name }, orgName: rep.org_name, submissions: mine })
})
