import { db, env, handle, HttpError, id, json } from '@/lib/server/core'

type Ctx = { params: Promise<{ token: string }> }

// Only the designs MRs can pick today; older ones remain viewable on past orders.
const DESIGNS = new Set(['vital', 'sage', 'aura', 'monarch', 'studio'])
const FILE_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf'])
const LOGO = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/
const MAX_LOGO = 900_000 // characters; the form shrinks logos well below this
const MAX_FILE = 10 * 1024 * 1024

/** Public: an MR submits a doctor (multipart form, optional letterhead file). */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { token } = await ctx.params
  const d = await db()
  const rep = await d
    .prepare('SELECT id, org_id, name, active FROM reps WHERE token = ?')
    .bind(token)
    .first<{ id: string; org_id: string; name: string; active: number }>()
  if (!rep) throw new HttpError(404, 'This link isn’t valid.')
  if (!rep.active) throw new HttpError(403, 'This link has been disabled.')

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    throw new HttpError(400, 'Invalid form data.')
  }
  const get = (k: string, max = 200) => String(form.get(k) ?? '').trim().slice(0, max)

  const name = get('fullName', 120).replace(/^dr\.?\s*/i, '')
  const required = { name, qualification: get('qualification'), specialization: get('specialization'), registration: get('registration'), clinic: get('clinic'), address: get('address'), city: get('city'), state: get('state'), pin: get('pin', 6) }
  const missing = Object.entries(required).filter(([, v]) => !v).map(([k]) => k)
  if (missing.length) throw new HttpError(400, `Please fill in: ${missing.join(', ')}.`)
  if (!/^[1-9][0-9]{5}$/.test(required.pin)) throw new HttpError(400, 'PIN code must be 6 digits.')

  const rawPhone = get('phone', 20).replace(/\s/g, '')
  if (rawPhone && !/^[6-9][0-9]{9}$/.test(rawPhone)) throw new HttpError(400, 'Mobile number must be a valid 10-digit number.')
  const pads = Math.min(50, Math.max(1, Number(get('pads', 3)) || 4))
  const filesQty = Math.min(5000, Math.max(0, Math.round(Number(get('files', 6)) || 0)))
  const design = DESIGNS.has(get('design')) ? get('design') : 'vital'

  const paperSize = get('paperSize') === 'A5' ? 'A5' : 'A4'
  const logo = String(form.get('logo') ?? '')
  if (logo && (logo.length > MAX_LOGO || !LOGO.test(logo))) throw new HttpError(400, 'We couldn’t use that logo. Please try a smaller JPG or PNG.')

  const subId = id('doc')
  let fileKey: string | null = null
  let fileName: string | null = null
  const file = form.get('letterhead')
  const bucket = (await env()).FILES as R2Bucket | undefined // optional until R2 is enabled
  if (bucket && file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE) throw new HttpError(400, 'File must be smaller than 10 MB.')
    if (!FILE_TYPES.has(file.type)) throw new HttpError(400, 'Please upload a JPG, PNG or PDF.')
    fileKey = `${rep.org_id}/${subId}/${crypto.randomUUID()}`
    fileName = file.name.slice(0, 120)
    await bucket.put(fileKey, file.stream(), { httpMetadata: { contentType: file.type } })
  }

  const insert = d
    .prepare(
      `INSERT INTO submissions (id, org_id, rep_id, rep_name, doctor, degree, specialization, registration, clinic, address, city, state, pin, phone, timings, design, pads, sheets_per_pad, files_qty, instructions, file_key, file_name, paper_size, has_logo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      subId, rep.org_id, rep.id, rep.name, `Dr. ${name}`, required.qualification, required.specialization, required.registration,
      required.clinic, required.address, required.city, required.state, required.pin, rawPhone ? `+91 ${rawPhone}` : '',
      get('timings', 120), design, pads, filesQty, get('instructions', 1000), fileKey, fileName, paperSize, logo ? 1 : 0,
    )
  await d.batch(logo ? [insert, d.prepare('INSERT INTO submission_logos (submission_id, data) VALUES (?, ?)').bind(subId, logo)] : [insert])
  return json({ ok: true, id: subId, doctor: `Dr. ${name}` }, 201)
})
