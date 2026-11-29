import {
  INFO_CONTENT_H,
  INFO_CONTENT_PAD_X,
  INFO_WIDTH,
} from './infografis-constants'
import type { TableRow } from './types'

const TABLE_HEADER_H = 42
const ROW_PAD_Y = 18
const CELL_GAP = 4
const PROV_COL_RATIO = 0.16
const DAY_COL_RATIO = 0.28

function approxWrapLines(text: string, fontSize: number, maxWidth: number): number {
  if (!text) return 1
  // Average glyph width ~0.52em for Inter/Helvetica at body sizes
  const avgCharW = fontSize * 0.52
  const charsPerLine = Math.max(8, Math.floor(maxWidth / avgCharW))
  return Math.max(1, Math.ceil(text.length / charsPerLine))
}

function estimateCellLines(lines: string[], fontSize: number, colWidth: number): number {
  if (!lines || lines.length === 0) return 1
  let total = 0
  for (const line of lines) {
    total += approxWrapLines(line, fontSize, colWidth - 16)
  }
  return Math.max(1, total)
}

export function estimateRowHeight(row: TableRow, textSize: number): number {
  const innerW = INFO_WIDTH - INFO_CONTENT_PAD_X * 2
  const provW = innerW * PROV_COL_RATIO
  const dayW = innerW * DAY_COL_RATIO

  const provLines = approxWrapLines(row.prov, textSize, provW - 16)
  let maxLines = Math.max(provLines, 1)

  for (const cell of row.cells) {
    maxLines = Math.max(maxLines, estimateCellLines(cell, textSize, dayW))
  }

  const lineH = textSize * 1.45
  return ROW_PAD_Y + maxLines * lineH + (maxLines - 1) * CELL_GAP * 0.25
}

/**
 * Pack whole province rows into pages that fit the infografis content box.
 * Header repeats on every table page.
 */
export function paginateTableRows(
  rows: TableRow[],
  textSize: number,
): TableRow[][] {
  if (rows.length === 0) return [[]]

  const usable = INFO_CONTENT_H - TABLE_HEADER_H - 8
  const pages: TableRow[][] = []
  let current: TableRow[] = []
  let used = 0

  for (const row of rows) {
    const h = estimateRowHeight(row, textSize)
    if (current.length > 0 && used + h > usable) {
      pages.push(current)
      current = []
      used = 0
    }
    // Extremely tall single row: still place alone on a page
    current.push(row)
    used += h
  }

  if (current.length > 0) pages.push(current)
  return pages
}
