<script setup lang="ts">
import { ref } from 'vue'
import InfografisChrome from '@/components/InfografisChrome.vue'
import {
  INFO_CONTENT_PAD_X,
  INFO_CONTENT_TOP,
  INFO_FOOTER_H,
  INFO_HEIGHT,
  INFO_WIDTH,
} from '@/lib/infografis-constants'

defineProps<{
  dateRangeText: string
  mapDayLabels: [string, string, string]
  mapImages: [string | null, string | null, string | null]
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
      class="info-sheet relative overflow-hidden text-black"
      :style="{ width: `${INFO_WIDTH}px`, height: `${INFO_HEIGHT}px` }"
    >
      <InfografisChrome :date-range-text="dateRangeText" />

      <div
        class="absolute left-0 right-0 z-10 flex flex-col gap-2.5"
        :style="{
          top: `${INFO_CONTENT_TOP}px`,
          bottom: `${INFO_FOOTER_H + 12}px`,
          paddingLeft: `${INFO_CONTENT_PAD_X}px`,
          paddingRight: `${INFO_CONTENT_PAD_X}px`,
        }"
      >
        <div
          v-for="(label, i) in mapDayLabels"
          :key="i"
          class="flex-1 min-h-0 flex flex-col items-center"
        >
          <div
            class="relative flex-1 min-h-0 w-[88%] overflow-hidden rounded-lg border border-white/40 bg-[#05334d] shadow-lg"
          >
            <div
              class="absolute bottom-2 left-2 z-10 px-1 py-0.5 text-[12px] font-bold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.85),0_0_1px_rgba(0,0,0,0.9)]"
            >
              Tanggal H+{{ i + 1 }} — {{ label }}
            </div>
            <img
              v-if="mapImages[i]"
              :src="mapImages[i]!"
              :alt="`Peta ${label}`"
              class="absolute inset-0 block h-full w-full object-cover"
              draggable="false"
            />
            <div
              v-else
              class="flex h-full w-full items-center justify-center text-sm text-white/70"
            >
              Memuat peta…
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
