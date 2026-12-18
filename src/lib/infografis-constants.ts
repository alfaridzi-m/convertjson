export const INFO_WIDTH = 1215
export const INFO_HEIGHT = 1519
export const INFO_BG_SRC = '/banjirrob_indonesia.png'
export const INFO_COVER_SRC = '/Cover-banjirob.png'

/**
 * Empty green date pill already painted on the background (px).
 * Only the date string is overlaid here — logo, title, and footer are in the PNG.
 */
export const INFO_DATE_PILL = {
  left: 335,
  top: 235,
  width: 544,
  height: 68,
} as const

/**
 * Cover page date pill — drawn on the open sky below the title (px).
 * Matches the BMKG green used on content-page date pills.
 */
export const INFO_COVER_DATE_PILL = {
  left: 280,
  top: 720,
  width: 655,
  height: 72,
  background: '#78C042',
} as const

/** Content box between the date pill and the baked-in footer (px). */
export const INFO_CONTENT_TOP = 322
export const INFO_FOOTER_TOP = 1467
export const INFO_FOOTER_H = INFO_HEIGHT - INFO_FOOTER_TOP
export const INFO_CONTENT_BOTTOM = INFO_FOOTER_TOP - 16
export const INFO_CONTENT_H = INFO_CONTENT_BOTTOM - INFO_CONTENT_TOP
export const INFO_CONTENT_PAD_X = 48

export const DEFAULT_TABLE_HEADER_COLOR = '#C45C26'
export const DEFAULT_TABLE_PROVINCE_TEXT_COLOR = '#C45C26'
export const DEFAULT_TABLE_DISTRICT_TEXT_COLOR = '#334155'
export const MIN_TABLE_TEXT_SIZE = 13
export const DEFAULT_TABLE_HEADER_TEXT_SIZE = 14
export const DEFAULT_TABLE_PROVINCE_TEXT_SIZE = 14
export const DEFAULT_TABLE_KABUPATEN_TEXT_SIZE = 14
export const DEFAULT_TABLE_KECAMATAN_TEXT_SIZE = 14

export interface TableTextSizes {
  header: number
  province: number
  kabupaten: number
  kecamatan: number
}

/** Clamp to the open range [MIN_TABLE_TEXT_SIZE, ∞). */
export function clampTableTextSize(value: number): number {
  if (!Number.isFinite(value)) return MIN_TABLE_TEXT_SIZE
  return Math.max(MIN_TABLE_TEXT_SIZE, Math.round(value))
}
