<script setup lang="ts">
import { ref } from 'vue'
import {
  INFO_COVER_DATE_PILL,
  INFO_COVER_SRC,
  INFO_HEIGHT,
  INFO_WIDTH,
} from '@/lib/infografis-constants'

defineProps<{
  dateRangeText: string
  zoomLevel: number
}>()

const sheetRef = ref<HTMLElement | null>(null)

defineExpose({
  getSheetEl: () => sheetRef.value,
})
</script>

<template>
  <div
    class="info-sheet-wrap"
    :style="{
      transform: zoomLevel === 1 ? undefined : `scale(${zoomLevel})`,
      marginBottom:
        zoomLevel < 1 ? `${(zoomLevel - 1) * INFO_HEIGHT}px` : '0px',
    }"
  >
    <div
      ref="sheetRef"
      class="info-sheet relative overflow-hidden"
      :style="{ width: `${INFO_WIDTH}px`, height: `${INFO_HEIGHT}px` }"
    >
      <img
        :src="INFO_COVER_SRC"
        alt="Halaman sampul infografis BMKG — Peringatan Dini Banjir Pesisir (Rob)"
        class="absolute inset-0 block h-full w-full object-cover"
        draggable="false"
      />

      <!-- Date pill overlaid on open sky below the title -->
      <div
        class="absolute z-10 flex items-center justify-center rounded-full font-bold text-white shadow-[0_4px_12px_rgba(0,0,0,0.28)]"
        :style="{
          left: `${INFO_COVER_DATE_PILL.left}px`,
          top: `${INFO_COVER_DATE_PILL.top}px`,
          width: `${INFO_COVER_DATE_PILL.width}px`,
          height: `${INFO_COVER_DATE_PILL.height}px`,
          backgroundColor: INFO_COVER_DATE_PILL.background,
          fontSize: '22px',
          letterSpacing: '0.2px',
          whiteSpace: 'nowrap',
        }"
      >
        {{ dateRangeText }}
      </div>
    </div>
  </div>
</template>
