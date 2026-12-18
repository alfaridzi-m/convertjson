import {
  INFO_CONTENT_H,
  INFO_CONTENT_PAD_X,
  INFO_WIDTH,
  type TableTextSizes,
} from './infografis-constants'
import type { TableRow } from './types'

const TABLE_HEADER_BASE_H = 28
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

/**
 * Estimate wrapped lines for a cell that mixes kabupaten (bold prefix) and
 * kecamatan (rest). Uses the larger of the two sizes for wrap width so we
 * don't under-count when one part is larger.
 */
function estimateCellLines(
  lines: string[],
  kabupatenSize: number,
  kecamatanSize: number,
  colWidth: number,
): number {
  if (!lines || lines.length === 0) return 1
  const wrapSize = Math.max(kabupatenSize, kecamatanSize)
  let total = 0
  for (const line of lines) {
    total += approxWrapLines(line, wrapSize, colWidth - 16)
  }
  return Math.max(1, total)
}

export function estimateRowHeight(row: TableRow, sizes: TableTextSizes): number {
  const innerW = INFO_WIDTH - INFO_CONTENT_PAD_X * 2
  const provW = innerW * PROV_COL_RATIO
  const dayW = innerW * DAY_COL_RATIO

  const provLines = approxWrapLines(row.prov, sizes.province, provW - 16)
  let maxCellLines = 1

  for (const cell of row.cells) {
    maxCellLines = Math.max(
      maxCellLines,
      estimateCellLines(cell, sizes.kabupaten, sizes.kecamatan, dayW),
    )
  }

  const provBlockH = provLines * sizes.province * 1.45
  const cellLineH = Math.max(sizes.kabupaten, sizes.kecamatan) * 1.45
  const cellBlockH =
    maxCellLines * cellLineH + (maxCellLines - 1) * CELL_GAP * 0.25

  return ROW_PAD_Y + Math.max(provBlockH, cellBlockH)
}

function estimateHeaderHeight(headerSize: number): number {
  return TABLE_HEADER_BASE_H + headerSize * 1.05
}

/**
 * Pack whole province rows into pages that fit the infografis content box.
 * Header repeats on every table page.
 */
export function paginateTableRows(
  rows: TableRow[],
  sizes: TableTextSizes | number,
): TableRow[][] {
  if (rows.length === 0) return [[]]

  const resolved: TableTextSizes =
    typeof sizes === 'number'
      ? {
          header: sizes,
          province: sizes,
          kabupaten: sizes,
          kecamatan: sizes,
        }
      : sizes

  const usable = INFO_CONTENT_H - estimateHeaderHeight(resolved.header) - 8
  const pages: TableRow[][] = []
  let current: TableRow[] = []
  let used = 0

  for (const row of rows) {
    const h = estimateRowHeight(row, resolved)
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
