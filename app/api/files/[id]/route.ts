import { db, env, handle, HttpError, requireUser } from '@/lib/server/core'

type Ctx = { params: Promise<{ id: string }> }

/** Streams a submission's uploaded letterhead photo — only to users of the same organization. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const { id } = await ctx.params
  const row = await (await db())
    .prepare('SELECT file_key, file_name FROM submissions WHERE id = ? AND org_id = ?')
    .bind(id, user.orgId)
    .first<{ file_key: string | null; file_name: string | null }>()
  if (!row?.file_key) throw new HttpError(404, 'File not found.')
  const obj = await ((await env()).FILES as R2Bucket | undefined)?.get(row.file_key)
  if (!obj) throw new HttpError(404, 'File not found.')
  const name = (row.file_name ?? 'letterhead').replace(/[^\w.\- ]/g, '_')
  return new Response(obj.body as ReadableStream, {
    headers: {
      'Content-Type': obj.httpMetadata?.contentType ?? 'application/octet-stream',
      'Content-Disposition': `inline; filename="${name}"`,
      'Cache-Control': 'private, max-age=300',
    },
  })
})
