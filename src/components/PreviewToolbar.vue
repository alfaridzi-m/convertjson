<script setup lang="ts">
const zoomLevel = defineModel<number>('zoomLevel', { required: true })
const previewMode = defineModel<'pdf' | 'infografis'>('previewMode', {
  required: true,
})
const pdfHeaderLang = defineModel<'en' | 'id'>('pdfHeaderLang', {
  required: true,
})

const zooms = [0.65, 0.85, 1]
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-4 py-2.5"
  >
    <div class="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
      <div
        class="inline-flex overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]"
      >
        <button
          type="button"
          class="ui-btn rounded-none px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          :class="
            previewMode === 'pdf'
              ? 'ui-btn-primary'
              : 'bg-[var(--surface-0)] text-[var(--text-muted)] hover:bg-[var(--interactive)]'
          "
          @click="previewMode = 'pdf'"
        >
          <i class="fa-solid fa-file-pdf" />
          <span>PDF</span>
        </button>
        <button
          type="button"
          class="ui-btn rounded-none border-l border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          :class="
            previewMode === 'infografis'
              ? 'ui-btn-primary'
              : 'bg-[var(--surface-0)] text-[var(--text-muted)] hover:bg-[var(--interactive)]'
          "
          @click="previewMode = 'infografis'"
        >
          <i class="fa-solid fa-image" />
          <span>Infografis</span>
        </button>
      </div>
      <span class="text-[var(--border-subtle)]">|</span>
      <i class="fa-regular fa-eye text-[var(--accent)]" />
      <span v-if="previewMode === 'pdf'">Pratinjau Dokumen PDF (Ukuran A4)</span>
      <span v-else>Pratinjau Infografis (1215×1519)</span>
      <template v-if="previewMode === 'pdf'">
        <span class="text-[var(--border-subtle)]">|</span>
        <span class="text-xs text-[var(--text-muted)]">
          Klik provinsi berwarna oranye pada peta untuk memilih highlight info wilayah
        </span>
      </template>
    </div>

    <div class="flex items-center gap-1.5">
      <template v-if="previewMode === 'pdf'">
        <div
          class="inline-flex overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]"
          role="group"
          aria-label="Bahasa kop surat PDF"
        >
          <button
            type="button"
            class="ui-btn rounded-none px-2.5 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
            :class="pdfHeaderLang === 'en' ? 'ui-btn-primary' : 'ui-btn-secondary'"
            :aria-pressed="pdfHeaderLang === 'en'"
            @click="pdfHeaderLang = 'en'"
          >
            EN
          </button>
          <button
            type="button"
            class="ui-btn rounded-none border-l border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
            :class="pdfHeaderLang === 'id' ? 'ui-btn-primary' : 'ui-btn-secondary'"
            :aria-pressed="pdfHeaderLang === 'id'"
            @click="pdfHeaderLang = 'id'"
          >
            ID
          </button>
        </div>
        <button
          v-for="z in zooms"
          :key="z"
          type="button"
          class="ui-btn px-2.5 py-1 text-xs font-medium tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
          :class="zoomLevel === z ? 'ui-btn-primary' : 'ui-btn-secondary'"
          @click="zoomLevel = z"
        >
          {{ Math.round(z * 100) }}%
        </button>
      </template>
      <span
        v-else
        class="ui-btn ui-btn-primary cursor-default px-2.5 py-1 text-xs font-medium tabular-nums"
        title="Zoom infografis dikunci di 65%"
        aria-label="Zoom infografis dikunci di 65 persen"
      >
        65%
      </span>
    </div>
  </div>
</template>
