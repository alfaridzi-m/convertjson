<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import AuthGate from '@/components/AuthGate.vue'
import AppHeader from '@/components/AppHeader.vue'
import SidebarForm from '@/components/SidebarForm.vue'
import PreviewToolbar from '@/components/PreviewToolbar.vue'
import A4Page1 from '@/components/A4Page1.vue'
import A4Page2 from '@/components/A4Page2.vue'
import InfoPageCover from '@/components/InfoPageCover.vue'
import InfoPage1 from '@/components/InfoPage1.vue'
import InfoPageTable from '@/components/InfoPageTable.vue'
import InfoPageLast from '@/components/InfoPageLast.vue'
import ToastStack from '@/components/ToastStack.vue'
import { useToasts } from '@/composables/useToasts'
import {
  addDaysISO,
  formatIndonesianDate,
  getThreeDatesISO,
  toISODate,
} from '@/lib/dates'
import {
  DOC_STRINGS,
  buildValidRangeText,
  formatDocDate,
  resolveSignUnit,
  type DocLang,
} from '@/lib/i18n'
import { fetchBanjirRob, fetchGeoJson } from '@/lib/fetch-bmkg'
import {
  DEFAULT_TABLE_HEADER_COLOR,
  DEFAULT_TABLE_DISTRICT_TEXT_COLOR,
  DEFAULT_TABLE_PROVINCE_TEXT_COLOR,
  DEFAULT_TABLE_HEADER_TEXT_SIZE,
  DEFAULT_TABLE_PROVINCE_TEXT_SIZE,
  DEFAULT_TABLE_KABUPATEN_TEXT_SIZE,
  DEFAULT_TABLE_KECAMATAN_TEXT_SIZE,
  clampTableTextSize,
} from '@/lib/infografis-constants'
import {
  formatInfografisDateRange,
  generateInfografisZip,
  preloadInfografisBackground,
} from '@/lib/infografis'
import { paginateTableRows } from '@/lib/infografis-paginate'
import {
  prepareGeoFeatures,
  preloadEsriSatelliteTiles,
  renderSingleMapCanvas,
} from '@/lib/map-render'
import { parseBanjirRobJSON } from '@/lib/parse-banjirrob'
import { generateOfficialPDF } from '@/lib/pdf'
import { buildThreeDayTableData } from '@/lib/table-data'
import type {
  GeoJsonData,
  HitBox,
  NormalizedByDate,
  PreparedFeature,
} from '@/lib/types'

const { toasts, showToast } = useToasts()

const AUTH_KEY = 'bmkg-rob-auth'
const isAuthenticated = ref(sessionStorage.getItem(AUTH_KEY) === '1')

function onAuthenticated() {
  isAuthenticated.value = true
  preloadEsriSatelliteTiles(esriTilesCache, () => scheduleCanvasRedraw())
  loadAllBMKGData(false)
}

const docNumber = ref('')
const signCity = ref('Jakarta')
const signUnit = ref('Direktorat Meteorologi Maritim')
const zoomLevel = ref(1)
const pdfZoomLevel = ref(1)
const previewMode = ref<'pdf' | 'infografis'>('pdf')
const pdfLang = ref<DocLang>('en')
const pdfLoading = ref(false)
const infoLoading = ref(false)
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')

const tableHeaderColor = ref(DEFAULT_TABLE_HEADER_COLOR)
const tableProvinceTextColor = ref(DEFAULT_TABLE_PROVINCE_TEXT_COLOR)
const tableDistrictTextColor = ref(DEFAULT_TABLE_DISTRICT_TEXT_COLOR)
const tableHeaderTextSize = ref(DEFAULT_TABLE_HEADER_TEXT_SIZE)
const tableProvinceTextSize = ref(DEFAULT_TABLE_PROVINCE_TEXT_SIZE)
const tableKabupatenTextSize = ref(DEFAULT_TABLE_KABUPATEN_TEXT_SIZE)
const tableKecamatanTextSize = ref(DEFAULT_TABLE_KECAMATAN_TEXT_SIZE)

const tableTextSizes = computed(() => ({
  header: clampTableTextSize(tableHeaderTextSize.value),
  province: clampTableTextSize(tableProvinceTextSize.value),
  kabupaten: clampTableTextSize(tableKabupatenTextSize.value),
  kecamatan: clampTableTextSize(tableKecamatanTextSize.value),
}))

const geoSourceLabel = ref('Mengambil data...')
const robSourceLabel = ref('Mengambil data...')

const baseDateISO = ref(toISODate(new Date()))
const startDateH1ISO = ref(addDaysISO(toISODate(new Date()), 1))
const normalizedByDate = ref<NormalizedByDate>({})
const preparedFeatures = ref<PreparedFeature[]>([])
const selectedProvPerCanvas = ref<[string | null, string | null, string | null]>([
  null,
  null,
  null,
])
const canvasHitBoxes = ref<[HitBox[], HitBox[], HitBox[]]>([[], [], []])
const esriTilesCache = reactive<Record<string, HTMLImageElement>>({})
const mapImages = ref<[string | null, string | null, string | null]>([
  null,
  null,
  null,
])

const page1Ref = ref<InstanceType<typeof A4Page1> | null>(null)
const infoPageCoverRef = ref<InstanceType<typeof InfoPageCover> | null>(null)
const infoPage1Ref = ref<InstanceType<typeof InfoPage1> | null>(null)
const infoTableRefs = ref<(InstanceType<typeof InfoPageTable> | null)[]>([])
const infoPageLastRef = ref<InstanceType<typeof InfoPageLast> | null>(null)

let redrawPending = false

const tableData = computed(() =>
  buildThreeDayTableData(startDateH1ISO.value, normalizedByDate.value),
)

const tablePages = computed(() =>
  paginateTableRows(tableData.value.rows, tableTextSizes.value),
)

const validRangeText = computed(() =>
  buildValidRangeText(tableData.value.dates, pdfLang.value),
)

const pdfDayHeaders = computed(
  () =>
    tableData.value.dates.map((d) => formatDocDate(d, pdfLang.value)) as [
      string,
      string,
      string,
    ],
)

const dayHeaders = computed(
  () =>
    tableData.value.dates.map((d) => formatIndonesianDate(d, false)) as [
      string,
      string,
      string,
    ],
)

const infoDateRangeText = computed(() =>
  formatInfografisDateRange(tableData.value.dates),
)

const emptyMessage = computed(() => {
  const { dates } = tableData.value
  return `Tidak terdapat wilayah potensi banjir pesisir (rob) pada periode ${formatIndonesianDate(dates[0], false)} s/d ${formatIndonesianDate(dates[2], false)}.`
})

const pdfEmptyMessage = computed(() => {
  const { dates } = tableData.value
  return DOC_STRINGS[pdfLang.value].emptyMessage(
    formatDocDate(dates[0], pdfLang.value),
    formatDocDate(dates[2], pdfLang.value),
  )
})

const signDateText = computed(() => {
  const city = signCity.value.trim() || 'Jakarta'
  return `${city}, ${formatDocDate(baseDateISO.value, pdfLang.value)}`
})

const resolvedSignUnit = computed(() =>
  resolveSignUnit(signUnit.value, pdfLang.value),
)

function setInfoTableRef(el: unknown, index: number) {
  if (el) {
    infoTableRefs.value[index] = el as InstanceType<typeof InfoPageTable>
  } else {
    infoTableRefs.value[index] = null
  }
}

function syncMapImages() {
  const canvases = page1Ref.value?.getMapCanvases?.() || []
  const next: [string | null, string | null, string | null] = [null, null, null]
  for (let i = 0; i < 3; i++) {
    const canvas = canvases[i]
    if (!canvas || canvas.width === 0) {
      next[i] = null
      continue
    }
    try {
      next[i] = canvas.toDataURL('image/jpeg', 0.92)
    } catch {
      next[i] = null
    }
  }
  mapImages.value = next
}

function scheduleCanvasRedraw() {
  if (redrawPending) return
  redrawPending = true
  requestAnimationFrame(() => {
    redrawPending = false
    renderAllCanvases()
  })
}

function renderAllCanvases() {
  const canvases = page1Ref.value?.getMapCanvases?.() || []
  const dates = getThreeDatesISO(startDateH1ISO.value)
  const nextHitBoxes: [HitBox[], HitBox[], HitBox[]] = [[], [], []]

  for (let i = 0; i < 3; i++) {
    const canvas = canvases[i]
    if (!canvas) continue
    nextHitBoxes[i] = renderSingleMapCanvas({
      canvas,
      dateISO: dates[i],
      dayIndex: i,
      normalizedByDate: normalizedByDate.value,
      preparedFeatures: preparedFeatures.value,
      selectedProv: selectedProvPerCanvas.value[i],
      esriTilesCache,
    })
  }
  canvasHitBoxes.value = nextHitBoxes
  syncMapImages()
}

function autoResolveDatesFromSource() {
  const todayISO = toISODate(new Date())
  baseDateISO.value = todayISO
  const defaultH1 = addDaysISO(todayISO, 1)
  const defaultH2 = addDaysISO(todayISO, 2)
  const defaultH3 = addDaysISO(todayISO, 3)
  const availableDates = Object.keys(normalizedByDate.value).sort()
  const hasOverlap = [defaultH1, defaultH2, defaultH3].some(
    (d) => normalizedByDate.value[d],
  )
  if (hasOverlap || availableDates.length === 0) {
    startDateH1ISO.value = defaultH1
  } else {
    const upcomingDates = availableDates.filter((d) => d >= defaultH1)
    startDateH1ISO.value =
      upcomingDates.length > 0 ? upcomingDates[0] : availableDates[0]
  }
}

async function loadAllBMKGData(forceRefresh = false) {
  status.value = 'loading'

  let geoOk = false
  let robOk = false

  const robPromise = fetchBanjirRob(forceRefresh)
    .then((res) => {
      normalizedByDate.value = parseBanjirRobJSON(res.data)
      const dates = Object.keys(normalizedByDate.value).sort()
      robSourceLabel.value =
        dates.length > 0
          ? `Aktif (${dates.length} tanggal • ${res.via})`
          : `Loaded tapi kosong (${res.via})`
      robOk = true
    })
    .catch(() => {
      normalizedByDate.value = {}
      robSourceLabel.value = 'Gagal memuat data JSON'
      showToast('Gagal memuat data JSON', 'error')
    })

  const geoPromise = fetchGeoJson(forceRefresh)
    .then((res) => {
      const geo = res.data as GeoJsonData
      preparedFeatures.value = prepareGeoFeatures(geo)
      const count = (geo.features || []).length
      geoSourceLabel.value = `Aktif (${count} poligon • ${res.via})`
      geoOk = true
    })
    .catch(() => {
      geoSourceLabel.value = 'Gagal memuat data GeoJSON'
      showToast('Gagal memuat data GeoJSON', 'error')
    })

  await Promise.all([robPromise, geoPromise])
  autoResolveDatesFromSource()
  await nextTick()
  renderAllCanvases()

  if (geoOk && robOk) {
    status.value = 'ready'
    showToast('Data berhasil dimuat', 'success')
  } else if (geoOk || robOk) {
    status.value = 'ready'
    showToast('Sebagian data berhasil dimuat', 'warning')
  } else {
    status.value = 'error'
  }
}

function onMapClick(dayIndex: number, e: MouseEvent) {
  const canvases = page1Ref.value?.getMapCanvases?.() || []
  const cnv = canvases[dayIndex]
  if (!cnv) return

  const rect = cnv.getBoundingClientRect()
  const scaleX = cnv.width / rect.width
  const scaleY = cnv.height / rect.height
  const x = (e.clientX - rect.left) * scaleX
  const y = (e.clientY - rect.top) * scaleY

  const boxes = canvasHitBoxes.value[dayIndex] || []
  let hit: string | null = null
  for (const b of boxes) {
    if (x >= b.x1 && x <= b.x2 && y >= b.y1 && y <= b.y2) {
      hit = b.prov
      break
    }
  }

  const next = [...selectedProvPerCanvas.value] as [
    string | null,
    string | null,
    string | null,
  ]
  next[dayIndex] = next[dayIndex] === hit ? null : hit
  selectedProvPerCanvas.value = next
  renderAllCanvases()
}

async function onDownloadPdf() {
  if (pdfLoading.value || infoLoading.value) return
  pdfLoading.value = true
  try {
    renderAllCanvases()
    await nextTick()
    const fileName = await generateOfficialPDF({
      docNumber: docNumber.value,
      signCity: signCity.value,
      signUnit: signUnit.value,
      baseDateISO: baseDateISO.value,
      startDateH1ISO: startDateH1ISO.value,
      normalizedByDate: normalizedByDate.value,
      mapCanvases: page1Ref.value?.getMapCanvases?.() || [],
      lang: pdfLang.value,
    })
    showToast(`PDF "${fileName}" berhasil dibuat dan diunduh!`, 'success')
  } catch (err) {
    console.error(err)
    const message = err instanceof Error ? err.message : String(err)
    showToast(`Terjadi kesalahan saat membuat PDF: ${message}`, 'error')
  } finally {
    pdfLoading.value = false
  }
}

async function onDownloadInfografis() {
  if (pdfLoading.value || infoLoading.value) return
  infoLoading.value = true

  const prevMode = previewMode.value
  const prevZoom = zoomLevel.value

  try {
    renderAllCanvases()
    await preloadInfografisBackground()
    previewMode.value = 'infografis'
    zoomLevel.value = 1
    await nextTick()
    // Allow layout/fonts to paint at native scale
    await new Promise((r) => setTimeout(r, 200))

    const sheets: HTMLElement[] = []
    const coverEl = infoPageCoverRef.value?.getSheetEl?.()
    if (coverEl) sheets.push(coverEl)
    const page1El = infoPage1Ref.value?.getSheetEl?.()
    if (page1El) sheets.push(page1El)

    for (let i = 0; i < tablePages.value.length; i++) {
      const el = infoTableRefs.value[i]?.getSheetEl?.()
      if (el) sheets.push(el)
    }
    const lastPageEl = infoPageLastRef.value?.getSheetEl?.()
    if (lastPageEl) sheets.push(lastPageEl)

    if (sheets.length === 0) {
      throw new Error('Halaman infografis belum siap. Coba buka tab Infografis lalu unduh lagi.')
    }

    const fileName = await generateInfografisZip({
      startDateH1ISO: startDateH1ISO.value,
      dates: tableData.value.dates,
      sheetElements: sheets,
    })
    showToast(`Infografis "${fileName}" berhasil diunduh!`, 'success')
  } catch (err) {
    console.error(err)
    const message = err instanceof Error ? err.message : String(err)
    showToast(`Terjadi kesalahan saat membuat infografis: ${message}`, 'error')
  } finally {
    previewMode.value = prevMode
    zoomLevel.value = prevZoom
    infoLoading.value = false
  }
}

watch(previewMode, (mode) => {
  // Export temporarily forces native scale; do not override while downloading.
  if (infoLoading.value) return
  if (mode === 'infografis') {
    pdfZoomLevel.value = zoomLevel.value
    zoomLevel.value = 0.65
  } else {
    zoomLevel.value = pdfZoomLevel.value
  }
})

watch(
  [normalizedByDate, preparedFeatures, startDateH1ISO, selectedProvPerCanvas],
  () => scheduleCanvasRedraw(),
  { deep: true },
)

onMounted(() => {
  if (!isAuthenticated.value) return
  void preloadInfografisBackground()
  preloadEsriSatelliteTiles(esriTilesCache, () => scheduleCanvasRedraw())
  loadAllBMKGData(false)
})
</script>

<template>
  <AuthGate v-if="!isAuthenticated" @authenticated="onAuthenticated" />

  <div
    v-else
    class="flex min-h-screen flex-col bg-[var(--surface-0)] text-[var(--text-primary)] lg:h-dvh lg:overflow-hidden"
  >
    <ToastStack :toasts="toasts" />

    <AppHeader
      :status="status"
      :pdf-loading="pdfLoading"
      :info-loading="infoLoading"
      @reload="loadAllBMKGData(true)"
      @download="onDownloadPdf"
      @download-infografis="onDownloadInfografis"
    />

    <main
      class="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 overflow-x-hidden p-4 sm:p-5 lg:min-h-0 lg:flex-row lg:overflow-hidden"
    >
      <SidebarForm
        v-model:doc-number="docNumber"
        v-model:sign-city="signCity"
        v-model:sign-unit="signUnit"
        v-model:table-header-color="tableHeaderColor"
        v-model:table-province-text-color="tableProvinceTextColor"
        v-model:table-district-text-color="tableDistrictTextColor"
        v-model:table-header-text-size="tableHeaderTextSize"
        v-model:table-province-text-size="tableProvinceTextSize"
        v-model:table-kabupaten-text-size="tableKabupatenTextSize"
        v-model:table-kecamatan-text-size="tableKecamatanTextSize"
        :preview-mode="previewMode"
        :geo-source-label="geoSourceLabel"
        :rob-source-label="robSourceLabel"
        :start-date-h1="startDateH1ISO"
        :normalized-by-date="normalizedByDate"
      />

      <section
        class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"
      >
        <PreviewToolbar
          v-model:zoom-level="zoomLevel"
          v-model:preview-mode="previewMode"
          v-model:pdf-lang="pdfLang"
        />

        <div
          class="flex-1 overflow-auto p-4 sm:p-8 flex flex-col items-center gap-8"
        >
          <!-- Keep PDF page 1 mounted so map canvases stay alive -->
          <div
            v-show="previewMode === 'pdf'"
            class="flex flex-col items-center gap-8"
          >
            <A4Page1
              ref="page1Ref"
              :doc-number="docNumber"
              :valid-range-text="validRangeText"
              :map-day-labels="pdfDayHeaders"
              :zoom-level="zoomLevel"
              :lang="pdfLang"
              @map-click="onMapClick"
              @ready="renderAllCanvases"
            />
            <A4Page2
              :day-headers="pdfDayHeaders"
              :rows="tableData.rows"
              :empty-message="pdfEmptyMessage"
              :sign-date-text="signDateText"
              :sign-unit="resolvedSignUnit"
              :zoom-level="zoomLevel"
              :lang="pdfLang"
            />
          </div>

          <div
            v-show="previewMode === 'infografis'"
            class="flex flex-col items-center gap-8"
          >
            <InfoPageCover
              ref="infoPageCoverRef"
              :date-range-text="infoDateRangeText"
              :zoom-level="zoomLevel"
            />
            <InfoPage1
              ref="infoPage1Ref"
              :date-range-text="infoDateRangeText"
              :map-day-labels="dayHeaders"
              :map-images="mapImages"
              :zoom-level="zoomLevel"
            />
            <InfoPageTable
              v-for="(chunk, i) in tablePages"
              :key="`info-table-${i}-${chunk.map((r) => r.prov).join('|')}`"
              :ref="(el) => setInfoTableRef(el, i)"
              :date-range-text="infoDateRangeText"
              :day-headers="dayHeaders"
              :rows="chunk"
              :empty-message="emptyMessage"
              :header-color="tableHeaderColor"
              :province-text-color="tableProvinceTextColor"
              :district-text-color="tableDistrictTextColor"
              :header-text-size="tableTextSizes.header"
              :province-text-size="tableTextSizes.province"
              :kabupaten-text-size="tableTextSizes.kabupaten"
              :kecamatan-text-size="tableTextSizes.kecamatan"
              :zoom-level="zoomLevel"
            />
            <InfoPageLast
              ref="infoPageLastRef"
              :zoom-level="zoomLevel"
            />
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
