<script setup lang="ts">
import {
  INFO_BG_SRC,
  INFO_DATE_PILL,
  INFO_HEIGHT,
  INFO_WIDTH,
} from '@/lib/infografis-constants'

defineProps<{
  dateRangeText: string
}>()
</script>

<template>
  <div
    class="info-chrome absolute inset-0 pointer-events-none"
    :style="{ width: `${INFO_WIDTH}px`, height: `${INFO_HEIGHT}px` }"
  >
    <img
      :src="INFO_BG_SRC"
      alt=""
      class="absolute inset-0 w-full h-full object-cover select-none"
      draggable="false"
    />

    <!-- Date only — title, logo, and footer are already on the background -->
    <div
      class="absolute z-10 flex items-center justify-center text-white font-bold"
      :style="{
        left: `${INFO_DATE_PILL.left}px`,
        top: `${INFO_DATE_PILL.top}px`,
        width: `${INFO_DATE_PILL.width}px`,
        height: `${INFO_DATE_PILL.height}px`,
        fontSize: '22px',
        letterSpacing: '0.2px',
        whiteSpace: 'nowrap',
      }"
    >
      {{ dateRangeText }}
    </div>
  </div>
</template>
