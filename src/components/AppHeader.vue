<script setup lang="ts">
import { LOGO_SRC } from '@/lib/draw-logo'

defineProps<{
  status: 'idle' | 'loading' | 'ready' | 'error'
  pdfLoading: boolean
  infoLoading: boolean
}>()

const emit = defineEmits<{
  reload: []
  download: []
  downloadInfografis: []
}>()

const statusClass: Record<string, string> = {
  idle: 'bg-[color-mix(in_srgb,var(--text-muted)_18%,transparent)] text-[var(--text-muted)] border-[var(--border-subtle)]',
  loading:
    'bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-[var(--warning)] border-[color-mix(in_srgb,var(--warning)_35%,transparent)]',
  ready:
    'bg-[color-mix(in_srgb,var(--success)_18%,transparent)] text-[var(--success)] border-[color-mix(in_srgb,var(--success)_35%,transparent)]',
  error:
    'bg-[color-mix(in_srgb,var(--danger)_18%,transparent)] text-[var(--danger)] border-[color-mix(in_srgb,var(--danger)_35%,transparent)]',
}

const statusDot: Record<string, string> = {
  idle: 'bg-[var(--text-muted)]',
  loading: 'bg-[var(--warning)] animate-pulse',
  ready: 'bg-[var(--success)]',
  error: 'bg-[var(--danger)]',
}

const statusLabel: Record<string, string> = {
  idle: 'Siap',
  loading: 'Memuat Data...',
  ready: 'Data Siap',
  error: 'Gagal Memuat',
}
</script>

<template>
  <header
    class="sticky top-0 z-30 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--surface-1)] text-[var(--text-primary)]"
  >
    <div
      class="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3"
    >
      <div class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--interactive)] p-1.5"
        >
          <img
            :src="LOGO_SRC"
            alt="Logo BMKG"
            class="h-full w-full object-contain"
          />
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h1
              class="text-sm font-semibold tracking-[var(--tracking-display)] sm:text-base"
            >
              BMKG Maritim • Generator PDF &amp; Infografis Banjir Pesisir (Rob)
            </h1>
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
              :class="statusClass[status]"
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="statusDot[status]"
              />
              {{ statusLabel[status] }}
            </span>
          </div>
          <p class="ui-muted mt-0.5 hidden sm:block">
            Konversi otomatis
            <code class="font-mono text-[var(--info)]">banjirrob_combine.json</code>
            &amp;
            <code class="font-mono text-[var(--success)]">indonesia-prov.geojson</code>
            ke PDF resmi &amp; infografis PNG
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="ui-btn ui-btn-secondary text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          :disabled="status === 'loading'"
          @click="emit('reload')"
        >
          <i
            class="fa-solid fa-arrows-rotate text-[var(--success)]"
            :class="{ 'fa-spin': status === 'loading' }"
          />
          <span>Muat Ulang Source BMKG</span>
        </button>
        <button
          type="button"
          class="ui-btn ui-btn-primary text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          :disabled="pdfLoading || infoLoading"
          @click="emit('download')"
        >
          <i
            class="fa-solid"
            :class="pdfLoading ? 'fa-spinner fa-spin' : 'fa-file-pdf'"
          />
          <span>{{ pdfLoading ? 'Menyusun PDF...' : 'Download PDF' }}</span>
        </button>
        <button
          type="button"
          class="ui-btn ui-btn-secondary text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          :disabled="pdfLoading || infoLoading"
          @click="emit('downloadInfografis')"
        >
          <i
            class="fa-solid"
            :class="infoLoading ? 'fa-spinner fa-spin' : 'fa-image'"
          />
          <span>{{ infoLoading ? 'Menyusun Infografis...' : 'Download Infografis' }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
