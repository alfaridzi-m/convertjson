<script setup lang="ts">
import { ref } from 'vue'
import { INFO_HEIGHT, INFO_WIDTH } from '@/lib/infografis-constants'

defineProps<{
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
        src="/last.png"
        alt="Halaman penutup infografis BMKG"
        class="absolute inset-0 block h-full w-full object-cover"
        draggable="false"
      />
    </div>
  </div>
</template>
