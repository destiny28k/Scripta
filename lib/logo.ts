const MAX_SIDE = 800 // plenty for a logo printed 3–4 cm wide
const MAX_CHARS = 700_000

/** Reads an image file and returns a small data URL, keeping transparency where possible. */
export async function shrinkLogo(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please upload a JPG or PNG logo.')
  if (file.size > 15 * 1024 * 1024) throw new Error('Logo must be smaller than 15 MB.')
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode().catch(() => { throw new Error('We couldn’t read that image. Please try another file.') })
    for (const side of [MAX_SIDE, 500]) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const png = canvas.toDataURL('image/png')
      if (png.length <= MAX_CHARS) return png
      if (file.type === 'image/jpeg') {
        const jpg = canvas.toDataURL('image/jpeg', 0.9)
        if (jpg.length <= MAX_CHARS) return jpg
      }
    }
    throw new Error('That logo is too detailed. Please try a simpler or smaller image.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
