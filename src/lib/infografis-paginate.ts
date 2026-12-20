import {
  INFO_CONTENT_PAD_X,
  INFO_CONTENT_TOP,
  INFO_FOOTER_H,
  INFO_HEIGHT,
  INFO_WIDTH,
  type TableTextSizes,
} from './infografis-constants'
import type { TableRow } from './types'

const LINE_HEIGHT = 1.45
const ROW_PAD_Y = 20
const HEADER_PAD_Y = 20
const CELL_PAD_X = 24
const LINE_GAP = 6
const PROV_COL_RATIO = 0.16
const DAY_COL_RATIO = 0.28
/** Conservative average glyph width so wrapping is not under-counted. */
const AVG_CHAR_W = 0.56
const MIN_SPLIT_SPACE = 88
const HEIGHT_SAFETY = 8

/** Visible table box on the infografis sheet (px). */
export const INFO_TABLE_WRAP_H =
  INFO_HEIGHT - INFO_CONTENT_TOP - (INFO_FOOTER_H + 12)

function tableInnerWidth(): number {
  return INFO_WIDTH - INFO_CONTENT_PAD_X * 2
}

function dayColWidth(): number {
  return tableInnerWidth() * DAY_COL_RATIO
}

function provColWidth(): number {
  return tableInnerWidth() * PROV_COL_RATIO
}

function approxWrapLines(text: string, fontSize: number, maxWidth: number): number {
  if (!text) return 1
  const avgCharW = fontSize * AVG_CHAR_W
  const charsPerLine = Math.max(8, Math.floor(maxWidth / avgCharW))
  return Math.max(1, Math.ceil(text.length / charsPerLine))
}

function lineHeight(kabupatenSize: number, kecamatanSize: number): number {
  return Math.max(kabupatenSize, kecamatanSize) * LINE_HEIGHT
}

function estimateLineHeight(
  line: string,
  kabupatenSize: number,
  kecamatanSize: number,
  colWidth: number,
): number {
  const wrapSize = Math.max(kabupatenSize, kecamatanSize)
  const wraps = approxWrapLines(line, wrapSize, colWidth - CELL_PAD_X)
  return wraps * wrapSize * LINE_HEIGHT
}

function estimateCellHeight(
  lines: string[],
  kabupatenSize: number,
  kecamatanSize: number,
  colWidth: number,
): number {
  if (!lines || lines.length === 0) return 0
  let total = 0
  for (let i = 0; i < lines.length; i++) {
    total += estimateLineHeight(
      lines[i] ?? '',
      kabupatenSize,
      kecamatanSize,
      colWidth,
    )
    if (i < lines.length - 1) total += LINE_GAP
  }
  return total
}

export function estimateRowHeight(row: TableRow, sizes: TableTextSizes): number {
  const provLines = approxWrapLines(
    row.prov,
    sizes.province,
    provColWidth() - CELL_PAD_X,
  )
  const provBlockH = provLines * sizes.province * LINE_HEIGHT

  let maxCellH = 0
  for (const cell of row.cells) {
    maxCellH = Math.max(
      maxCellH,
      estimateCellHeight(cell, sizes.kabupaten, sizes.kecamatan, dayColWidth()),
    )
  }

  const emptyLineH = lineHeight(sizes.kabupaten, sizes.kecamatan)
  return ROW_PAD_Y + Math.max(provBlockH, maxCellH, emptyLineH)
}

function estimateHeaderHeight(headerSize: number): number {
  return HEADER_PAD_Y + headerSize * LINE_HEIGHT
}

function cellFits(
  lines: string[],
  maxCellH: number,
  sizes: TableTextSizes,
): boolean {
  return (
    estimateCellHeight(
      lines,
      sizes.kabupaten,
      sizes.kecamatan,
      dayColWidth(),
    ) <= maxCellH
  )
}

function joinPrefixed(prefix: string, items: string[]): string {
  const body = items.join(', ')
  return prefix ? `${prefix} ${body}` : body
}

/**
 * Split one kabupaten/kecamatan line so the first part fits in maxCellH.
 * Continuation keeps the kabupaten prefix when present.
 */
function splitLongLine(
  line: string,
  maxCellH: number,
  sizes: TableTextSizes,
): { head: string; tail: string | null } {
  if (cellFits([line], maxCellH, sizes)) return { head: line, tail: null }

  const colon = line.indexOf(':')
  const prefix = colon >= 0 ? line.slice(0, colon + 1) : ''
  const rest = (colon >= 0 ? line.slice(colon + 1) : line).trim()
  const items = rest
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  if (items.length <= 1) return { head: line, tail: null }

  let best = 1
  for (let n = 1; n < items.length; n++) {
    const candidate = joinPrefixed(prefix, items.slice(0, n))
    if (!cellFits([candidate], maxCellH, sizes)) break
    best = n
  }

  const head = joinPrefixed(prefix, items.slice(0, best))
  const tailItems = items.slice(best)
  if (tailItems.length === 0) return { head: line, tail: null }
  return { head, tail: joinPrefixed(prefix, tailItems) }
}

function takeCellPrefix(
  lines: string[],
  maxCellH: number,
  sizes: TableTextSizes,
): { taken: string[]; rest: string[] } {
  if (!lines.length) return { taken: [], rest: [] }

  const taken: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const candidate = [...taken, line]
    if (cellFits(candidate, maxCellH, sizes)) {
      taken.push(line)
      continue
    }

    if (taken.length === 0) {
      const { head, tail } = splitLongLine(line, maxCellH, sizes)
      const rest = tail ? [tail, ...lines.slice(i + 1)] : lines.slice(i + 1)
      return { taken: [head], rest }
    }

    return { taken, rest: lines.slice(i) }
  }

  return { taken, rest: [] }
}

function rowHasAreaText(row: TableRow): boolean {
  return row.cells.some((cell) => cell.length > 0)
}

function splitRowToHeight(
  row: TableRow,
  sizes: TableTextSizes,
  maxHeight: number,
): { fit: TableRow; rest: TableRow | null } {
  const maxCellH = Math.max(
    lineHeight(sizes.kabupaten, sizes.kecamatan),
    maxHeight - ROW_PAD_Y,
  )

  const takenCells: string[][] = []
  const restCells: string[][] = []
  for (const cell of row.cells) {
    const { taken, rest } = takeCellPrefix(cell, maxCellH, sizes)
    takenCells.push(taken)
    restCells.push(rest)
  }

  const fit: TableRow = { prov: row.prov, cells: takenCells }
  const rest: TableRow = { prov: row.prov, cells: restCells }

  if (!rowHasAreaText(fit) && rowHasAreaText(row)) {
    // Guarantee progress if the budget is extremely small.
    const forcedTaken = row.cells.map((cell) => (cell[0] ? [cell[0]] : []))
    const forcedRest = row.cells.map((cell) => cell.slice(1))
    return {
      fit: { prov: row.prov, cells: forcedTaken },
      rest: forcedRest.some((cell) => cell.length > 0)
        ? { prov: row.prov, cells: forcedRest }
        : null,
    }
  }

  return {
    fit,
    rest: rowHasAreaText(rest) ? rest : null,
  }
}

function resolveSizes(sizes: TableTextSizes | number): TableTextSizes {
  if (typeof sizes === 'number') {
    return {
      header: sizes,
      province: sizes,
      kabupaten: sizes,
      kecamatan: sizes,
    }
  }
  return sizes
}

/**
 * Pack province rows into infografis pages. If one province has more
 * wilayah than a sheet can hold, split that row onto the next image.
 * Header repeats on every table page.
 */
export function paginateTableRows(
  rows: TableRow[],
  sizes: TableTextSizes | number,
): TableRow[][] {
  if (rows.length === 0) return [[]]

  const resolved = resolveSizes(sizes)
  const usable =
    INFO_TABLE_WRAP_H - estimateHeaderHeight(resolved.header) - HEIGHT_SAFETY
  const pages: TableRow[][] = []
  let current: TableRow[] = []
  let used = 0

  const flush = () => {
    if (current.length === 0) return
    pages.push(current)
    current = []
    used = 0
  }

  for (const row of rows) {
    let remaining: TableRow | null = row

    while (remaining) {
      const h = estimateRowHeight(remaining, resolved)
      const space = usable - used

      if (h <= space) {
        current.push(remaining)
        used += h
        remaining = null
        continue
      }

      // Whole remainder fits on a fresh page: keep the province intact.
      if (current.length > 0 && h <= usable) {
        flush()
        continue
      }

      // Not enough leftover room to split cleanly — start a new page.
      if (current.length > 0 && space < MIN_SPLIT_SPACE) {
        flush()
        continue
      }

      const target = current.length > 0 ? space : usable
      const { fit, rest } = splitRowToHeight(remaining, resolved, target)
      const fitH = estimateRowHeight(fit, resolved)

      if (current.length > 0 && fitH > space) {
        flush()
        continue
      }

      current.push(fit)
      used += fitH
      remaining = rest

      if (remaining) flush()
    }
  }

  flush()
  return pages
}
