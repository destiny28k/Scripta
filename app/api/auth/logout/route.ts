import { destroySession, handle, json } from '@/lib/server/core'

export const POST = handle(async () => {
  await destroySession()
  return json({ ok: true })
})
