import { db, handle, HttpError, requireUser } from '@/lib/server/core'

type Ctx = { params: Promise<{ id: string }> }

/** The clinic logo on an order — only to users of the same organization. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const { id } = await ctx.params
  const row = await (await db())
    .prepare('SELECT l.data FROM submission_logos l JOIN submissions s ON s.id = l.submission_id WHERE s.id = ? AND s.org_id = ?')
    .bind(id, user.orgId)
    .first<{ data: string }>()
  const m = row && /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(row.data)
  if (!m) throw new HttpError(404, 'Logo not found.')
  return new Response(Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)), {
    headers: { 'Content-Type': m[1], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' },
  })
})
