<script setup lang="ts">
import { formatIndonesianDate, getThreeDatesISO } from '@/lib/dates'
import {
  MIN_TABLE_TEXT_SIZE,
  clampTableTextSize,
} from '@/lib/infografis-constants'
import type { NormalizedByDate } from '@/lib/types'
import { computed } from 'vue'

const docNumber = defineModel<string>('docNumber', { required: true })
const signCity = defineModel<string>('signCity', { required: true })
const signUnit = defineModel<string>('signUnit', { required: true })
const tableHeaderColor = defineModel<string>('tableHeaderColor', { required: true })
const tableProvinceTextColor = defineModel<string>('tableProvinceTextColor', { required: true })
const tableDistrictTextColor = defineModel<string>('tableDistrictTextColor', { required: true })
const tableHeaderTextSize = defineModel<number>('tableHeaderTextSize', { required: true })
const tableProvinceTextSize = defineModel<number>('tableProvinceTextSize', { required: true })
const tableKabupatenTextSize = defineModel<number>('tableKabupatenTextSize', { required: true })
const tableKecamatanTextSize = defineModel<number>('tableKecamatanTextSize', { required: true })

const props = defineProps<{
  previewMode: 'pdf' | 'infografis'
  geoSourceLabel: string
  robSourceLabel: string
  startDateH1: string
  normalizedByDate: NormalizedByDate
}>()

const daySummaries = computed(() => {
  const dates = getThreeDatesISO(props.startDateH1)
  return dates.map((dt, idx) => {
    const count = Object.keys(props.normalizedByDate[dt] || {}).length
    return {
      label: `H+${idx + 1}`,
      date: formatIndonesianDate(dt, false),
      count,
      hasData: count > 0,
    }
  })
})

function onColorTextFor(e: Event, setter: (value: string) => void) {
  const val = (e.target as HTMLInputElement).value.trim()
  if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
    setter(val.toUpperCase())
  }
}

function onTextSizeInput(
  e: Event,
  setter: (value: number) => void,
) {
  const raw = (e.target as HTMLInputElement).valueAsNumber
  setter(clampTableTextSize(raw))
}
</script>

<template>
  <aside
    class="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-0 lg:max-h-full lg:w-[370px] lg:self-start lg:overflow-y-auto xl:w-[390px]"
  >
    <section v-show="previewMode === 'pdf'" class="ui-panel space-y-4">
      <div>
        <h2 class="ui-section-title">
          <i class="fa-solid fa-file-signature text-[var(--accent)]" />
          Atribut Surat &amp; Penandatangan
        </h2>
        <p class="ui-muted mt-1">
          Data peta, periode, tabel wilayah, dan himbauan dimuat otomatis.
        </p>
      </div>

      <div class="space-y-3.5 text-sm">
        <div>
          <label for="inputDocNumber" class="ui-label">Nomor Surat (No:)</label>
          <input
            id="inputDocNumber"
            v-model="docNumber"
            type="text"
            placeholder="B/ME.01.02/PDBP/(Nomor Produk)/(UPT)/(Bulan Romawi)/(Tahun)"
            class="ui-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          />
        </div>

        <div>
          <label for="inputSignCity" class="ui-label">Kota</label>
          <input
            id="inputSignCity"
            v-model="signCity"
            type="text"
            placeholder="Masukkan kota penandatangan"
            class="ui-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          />
        </div>

        <div>
          <label for="inputSignUnit" class="ui-label">Unit Penandatangan</label>
          <input
            id="inputSignUnit"
            v-model="signUnit"
            type="text"
            placeholder="Masukkan unit penandatangan"
            class="ui-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          />
        </div>
      </div>
    </section>

    <section v-show="previewMode === 'infografis'" class="ui-panel space-y-3.5">
      <div>
        <h2 class="ui-section-title">
          <i class="fa-solid fa-palette text-[var(--warning)]" />
          Gaya Tabel Infografis
        </h2>
        <p class="ui-muted mt-1">
          Warna dan ukuran teks per bagian tabel (pratinjau &amp; export).
        </p>
      </div>

      <div class="space-y-3 text-sm">
        <div>
          <label for="inputHeaderColorHex" class="ui-label">Warna Header Tabel</label>
          <div
            class="flex h-9 items-stretch overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-0)] focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          >
            <label
              for="inputHeaderColor"
              class="relative w-10 shrink-0 cursor-pointer border-r border-[var(--border-subtle)]"
              :title="tableHeaderColor"
            >
              <span
                class="block h-full w-full"
                :style="{ backgroundColor: tableHeaderColor }"
                aria-hidden="true"
              />
              <input
                id="inputHeaderColor"
                v-model="tableHeaderColor"
                type="color"
                class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Pilih warna header tabel"
              />
            </label>
            <input
              id="inputHeaderColorHex"
              type="text"
              :value="tableHeaderColor"
              maxlength="7"
              placeholder="#C45C26"
              aria-label="Kode hex warna header tabel"
              class="min-w-0 flex-1 border-0 bg-transparent px-3 font-mono text-sm uppercase tracking-wider text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              @change="(e) => onColorTextFor(e, (v) => (tableHeaderColor = v))"
              @blur="(e) => onColorTextFor(e, (v) => (tableHeaderColor = v))"
            />
          </div>
        </div>

        <div>
          <label for="inputProvinceTextColorHex" class="ui-label">Warna Teks Provinsi</label>
          <div
            class="flex h-9 items-stretch overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-0)] focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          >
            <label
              for="inputProvinceTextColor"
              class="relative w-10 shrink-0 cursor-pointer border-r border-[var(--border-subtle)]"
              :title="tableProvinceTextColor"
            >
              <span
                class="block h-full w-full"
                :style="{ backgroundColor: tableProvinceTextColor }"
                aria-hidden="true"
              />
              <input
                id="inputProvinceTextColor"
                v-model="tableProvinceTextColor"
                type="color"
                class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Pilih warna teks provinsi"
              />
            </label>
            <input
              id="inputProvinceTextColorHex"
              type="text"
              :value="tableProvinceTextColor"
              maxlength="7"
              placeholder="#C45C26"
              aria-label="Kode hex warna teks provinsi"
              class="min-w-0 flex-1 border-0 bg-transparent px-3 font-mono text-sm uppercase tracking-wider text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              @change="(e) => onColorTextFor(e, (v) => (tableProvinceTextColor = v))"
              @blur="(e) => onColorTextFor(e, (v) => (tableProvinceTextColor = v))"
            />
          </div>
        </div>

        <div>
          <label for="inputDistrictTextColorHex" class="ui-label">Warna Teks Kecamatan</label>
          <div
            class="flex h-9 items-stretch overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-0)] focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
          >
            <label
              for="inputDistrictTextColor"
              class="relative w-10 shrink-0 cursor-pointer border-r border-[var(--border-subtle)]"
              :title="tableDistrictTextColor"
            >
              <span
                class="block h-full w-full"
                :style="{ backgroundColor: tableDistrictTextColor }"
                aria-hidden="true"
              />
              <input
                id="inputDistrictTextColor"
                v-model="tableDistrictTextColor"
                type="color"
                class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Pilih warna teks kecamatan"
              />
            </label>
            <input
              id="inputDistrictTextColorHex"
              type="text"
              :value="tableDistrictTextColor"
              maxlength="7"
              placeholder="#334155"
              aria-label="Kode hex warna teks kecamatan"
              class="min-w-0 flex-1 border-0 bg-transparent px-3 font-mono text-sm uppercase tracking-wider text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              @change="(e) => onColorTextFor(e, (v) => (tableDistrictTextColor = v))"
              @blur="(e) => onColorTextFor(e, (v) => (tableDistrictTextColor = v))"
            />
          </div>
        </div>

        <div class="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <div class="text-xs font-semibold text-[var(--text-muted)]">
            Ukuran Teks (px, min {{ MIN_TABLE_TEXT_SIZE }})
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label for="inputHeaderTextSize" class="ui-label">Header Tabel</label>
              <input
                id="inputHeaderTextSize"
                type="number"
                :min="MIN_TABLE_TEXT_SIZE"
                step="1"
                :value="tableHeaderTextSize"
                inputmode="numeric"
                class="ui-input tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
                @change="(e) => onTextSizeInput(e, (v) => (tableHeaderTextSize = v))"
                @blur="(e) => onTextSizeInput(e, (v) => (tableHeaderTextSize = v))"
              />
            </div>
            <div>
              <label for="inputProvinceTextSize" class="ui-label">Nama Provinsi</label>
              <input
                id="inputProvinceTextSize"
                type="number"
                :min="MIN_TABLE_TEXT_SIZE"
                step="1"
                :value="tableProvinceTextSize"
                inputmode="numeric"
                class="ui-input tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
                @change="(e) => onTextSizeInput(e, (v) => (tableProvinceTextSize = v))"
                @blur="(e) => onTextSizeInput(e, (v) => (tableProvinceTextSize = v))"
              />
            </div>
            <div>
              <label for="inputKabupatenTextSize" class="ui-label">Kabupaten</label>
              <input
                id="inputKabupatenTextSize"
                type="number"
                :min="MIN_TABLE_TEXT_SIZE"
                step="1"
                :value="tableKabupatenTextSize"
                inputmode="numeric"
                class="ui-input tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
                @change="(e) => onTextSizeInput(e, (v) => (tableKabupatenTextSize = v))"
                @blur="(e) => onTextSizeInput(e, (v) => (tableKabupatenTextSize = v))"
              />
            </div>
            <div>
              <label for="inputKecamatanTextSize" class="ui-label">Kecamatan</label>
              <input
                id="inputKecamatanTextSize"
                type="number"
                :min="MIN_TABLE_TEXT_SIZE"
                step="1"
                :value="tableKecamatanTextSize"
                inputmode="numeric"
                class="ui-input tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
                @change="(e) => onTextSizeInput(e, (v) => (tableKecamatanTextSize = v))"
                @blur="(e) => onTextSizeInput(e, (v) => (tableKecamatanTextSize = v))"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="ui-panel space-y-3.5">
      <h2 class="ui-section-title">
        <i class="fa-solid fa-satellite-dish text-[var(--success)]" />
        Status Sumber Data
      </h2>

      <div class="space-y-2 text-sm">
        <div
          class="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-0)] p-3"
        >
          <div class="font-semibold text-[var(--text-primary)]">Peta</div>
          <div class="ui-muted mt-1 break-all">
            {{ geoSourceLabel }}
          </div>
        </div>

        <div
          class="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-0)] p-3"
        >
          <div class="font-semibold text-[var(--text-primary)]">Data</div>
          <div class="ui-muted mt-1 break-all">
            {{ robSourceLabel }}
          </div>
        </div>
      </div>

      <div>
        <div class="mb-2 text-xs font-semibold text-[var(--text-muted)]">
          Ringkasan Kejadian 3 Hari (H+1 s/d H+3)
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div
            v-for="day in daySummaries"
            :key="day.label"
            class="rounded-[var(--radius-lg)] border p-2 text-left"
            :class="
              day.hasData
                ? 'border-[color-mix(in_srgb,var(--warning)_40%,var(--border-subtle))] bg-[color-mix(in_srgb,var(--warning)_12%,var(--surface-0))] text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-0)] text-[var(--text-muted)]'
            "
          >
            <div class="text-xs font-semibold uppercase tracking-wider opacity-75">
              {{ day.label }}
            </div>
            <div class="mt-0.5 truncate text-xs font-semibold">{{ day.date }}</div>
            <div class="mt-0.5 text-xs font-medium tabular-nums">
              {{ day.count }} Provinsi
            </div>
          </div>
        </div>
      </div>
    </section>
  </aside>
</template>
