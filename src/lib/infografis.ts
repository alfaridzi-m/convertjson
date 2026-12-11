import { toPng } from 'html-to-image'
import JSZip from 'jszip'
import { formatIndonesianDate } from './dates'
import {
  INFO_BG_SRC,
  INFO_COVER_SRC,
  INFO_HEIGHT,
  INFO_WIDTH,
} from './infografis-constants'

export interface GenerateInfografisOptions {
  startDateH1ISO: string
  dates: [string, string, string]
  sheetElements: HTMLElement[]
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function waitForImg(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => resolve()
    img.addEventListener('load', done, { once: true })
    img.addEventListener('error', done, { once: true })
  })
}

async function waitForSheetAssets(el: HTMLElement): Promise<void> {
  const imgs = Array.from(el.querySelectorAll('img'))
  await Promise.all(imgs.map((img) => waitForImg(img)))
  await new Promise((r) => requestAnimationFrame(() => r(null)))
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve()
    img.onerror = () => resolve()
    img.src = src
  })
}

export function preloadInfografisBackground(): Promise<void> {
  return Promise.all([
    preloadImage(INFO_BG_SRC),
    preloadImage(INFO_COVER_SRC),
  ]).then(() => undefined)
}

async function captureSheet(el: HTMLElement): Promise<string> {
  await waitForSheetAssets(el)
  return toPng(el, {
    width: INFO_WIDTH,
    height: INFO_HEIGHT,
    pixelRatio: 1,
    cacheBust: true,
    style: {
      transform: 'none',
      marginBottom: '0px',
    },
  })
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(',')
  const mime = /data:([^;]+);/.exec(header)?.[1] || 'image/png'
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

export async function generateInfografisZip(
  opts: GenerateInfografisOptions,
): Promise<string> {
  const { dates, sheetElements } = opts
  if (!sheetElements.length) {
    throw new Error('Tidak ada halaman infografis untuk diekspor')
  }

  const zip = new JSZip()
  const folder = zip.folder('infografis') || zip

  for (let i = 0; i < sheetElements.length; i++) {
    const el = sheetElements[i]
    if (!el) continue
    const dataUrl = await captureSheet(el)
    const blob = dataUrlToBlob(dataUrl)
    const pageName = `halaman-${String(i + 1).padStart(2, '0')}.png`
    folder.file(pageName, blob)
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' })
  const date0 = dates[0].replace(/-/g, '')
  const date2 = dates[2].replace(/-/g, '')
  const fileName = `Infografis_Peringatan_Dini_Banjir_Pesisir_${date0}_sd_${date2}.zip`
  triggerDownload(zipBlob, fileName)
  return fileName
}

export function formatInfografisDateRange(dates: [string, string, string]): string {
  return `${formatIndonesianDate(dates[0], false)} – ${formatIndonesianDate(dates[2], false)}`
}
