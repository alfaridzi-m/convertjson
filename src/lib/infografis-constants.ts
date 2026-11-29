export const INFO_WIDTH = 1215
export const INFO_HEIGHT = 1519
export const INFO_BG_SRC = '/banjirrob_indonesia.png'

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
export const DEFAULT_TABLE_TEXT_SIZE = 12
export const TABLE_TEXT_SIZES = [11, 12, 13, 14] as const

export type TableTextSize = (typeof TABLE_TEXT_SIZES)[number]
