import { formatIndonesianDate } from './dates'
import { OFFICIAL_HIMBAUAN } from './constants'

/** Language of the official PDF document (letterhead + body). */
export type DocLang = 'en' | 'id'

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export interface DocStrings {
  title: string
  region: string
  validFrom: string
  provinceHeader: string
  defaultSignUnit: string
  himbauan: readonly [string, string, string]
  emptyMessage: (from: string, to: string) => string
}

export const DOC_STRINGS: Record<DocLang, DocStrings> = {
  id: {
    title: 'INFORMASI POTENSI BANJIR PESISIR (ROB)',
    region: 'Wilayah Indonesia',
    validFrom: 'Berlaku Tanggal',
    provinceHeader: 'Provinsi',
    defaultSignUnit: 'Direktorat Meteorologi Maritim',
    himbauan: OFFICIAL_HIMBAUAN,
    emptyMessage: (from, to) =>
      `Tidak terdapat potensi banjir pesisir (rob) pada periode ${from} - ${to}.`,
  },
  en: {
    title: 'Coastal Flood Early Warning In',
    region: 'Indonesia Region',
    validFrom: 'Valid from',
    provinceHeader: 'Province',
    defaultSignUnit: 'Maritime Meteorology Directorate',
    himbauan: [
      'The potential for coastal flooding generally impacts community activities around ports and coastal areas, such as loading and unloading activities at ports, activities in coastal settlements, as well as salt pond and inland fisheries activities.',
      'The public is advised to always remain alert and prepared to anticipate the impacts of Maximum Sea Water Tides and to pay attention to maritime weather information updates from BMKG.',
      'This early warning information is provided so that it can be anticipated.',
    ],
    emptyMessage: (from, to) =>
      `There is no potential coastal flooding (rob) for the period ${from} - ${to}.`,
  },
}

/**
 * Blank or untouched (default Indonesian) sign unit follows the document
 * language; a custom value typed by the user is kept as-is.
 */
export function resolveSignUnit(signUnit: string, lang: DocLang): string {
  const trimmed = signUnit.trim()
  if (!trimmed || trimmed === DOC_STRINGS.id.defaultSignUnit) {
    return DOC_STRINGS[lang].defaultSignUnit
  }
  return trimmed
}

export function formatDocDate(isoStr: string, lang: DocLang): string {
  if (lang === 'id') return formatIndonesianDate(isoStr, false)
  if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return '-'
  const [y, m, d] = isoStr.split('-').map(Number)
  return `${d} ${ENGLISH_MONTHS[m - 1]} ${y}`
}

export function buildValidRangeText(
  dates: readonly [string, string, string],
  lang: DocLang,
): string {
  return `${DOC_STRINGS[lang].validFrom} ${formatDocDate(dates[0], lang)} - ${formatDocDate(dates[2], lang)}`
}
