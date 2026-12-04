export const LENS_REPLY_MAX_CODE_POINTS = 200
export const LENS_RENDER_MAX_CODE_POINTS = 220
const REPLY_ELLIPSIS = '...'

export function truncateCodePoints(text: string, maxCodePoints: number): string {
  if (maxCodePoints < 0) throw new RangeError('maxCodePoints must not be negative')
  const points = Array.from(text)
  return points.length <= maxCodePoints ? text : points.slice(0, maxCodePoints).join('')
}

export function shapeReply(reply: string | null | undefined, emptyReply: string): string {
  const normalized = (reply ?? '').replace(/\s+/g, ' ').trim()
  if (!normalized) return emptyReply
  if (Array.from(normalized).length <= LENS_REPLY_MAX_CODE_POINTS) return normalized

  const contentLimit = LENS_REPLY_MAX_CODE_POINTS - REPLY_ELLIPSIS.length
  return truncateCodePoints(normalized, contentLimit).trimEnd() + REPLY_ELLIPSIS
}

export function capLensText(text: string): string {
  return truncateCodePoints(text, LENS_RENDER_MAX_CODE_POINTS)
}
