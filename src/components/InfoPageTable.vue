<script setup lang="ts">
import { computed, ref } from 'vue'
import InfografisChrome from '@/components/InfografisChrome.vue'
import {
  INFO_CONTENT_PAD_X,
  INFO_CONTENT_TOP,
  INFO_FOOTER_H,
  INFO_HEIGHT,
  INFO_WIDTH,
} from '@/lib/infografis-constants'
import type { TableRow } from '@/lib/types'

const props = defineProps<{
  dateRangeText: string
  dayHeaders: [string, string, string]
  rows: TableRow[]
  emptyMessage: string
  headerColor: string
  provinceTextColor: string
  districtTextColor: string
  headerTextSize: number
  provinceTextSize: number
  kabupatenTextSize: number
  kecamatanTextSize: number
  zoomLevel: number
}>()

const sheetRef = ref<HTMLElement | null>(null)

const accentColor = computed(() => props.headerColor || '#C45C26')
const provinceTextColor = computed(() => props.provinceTextColor || '#C45C26')
const districtTextColor = computed(() => props.districtTextColor || '#334155')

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
        class="absolute left-0 right-0 z-10"
        :style="{
          top: `${INFO_CONTENT_TOP}px`,
          bottom: `${INFO_FOOTER_H + 12}px`,
          paddingLeft: `${INFO_CONTENT_PAD_X}px`,
          paddingRight: `${INFO_CONTENT_PAD_X}px`,
        }"
      >
        <div
          class="info-table-wrap h-full overflow-hidden rounded-t-xl shadow-lg"
          style="background: rgba(255, 255, 255, 0.92)"
        >
          <table
            class="info-table w-full border-collapse"
            :style="{ lineHeight: 1.45 }"
          >
            <thead>
              <tr>
                <th
                  class="w-[16%] text-left font-bold text-white px-3 py-2.5"
                  :style="{
                    backgroundColor: accentColor,
                    fontSize: `${headerTextSize}px`,
                  }"
                >
                  Provinsi
                </th>
                <th
                  v-for="(h, i) in dayHeaders"
                  :key="i"
                  class="w-[28%] text-left font-bold text-white px-3 py-2.5"
                  :style="{
                    backgroundColor: accentColor,
                    fontSize: `${headerTextSize}px`,
                  }"
                >
                  {{ h }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="rows.length === 0">
                <td
                  colspan="4"
                  class="text-center py-8 text-slate-500 italic px-3"
                  :style="{ fontSize: `${kecamatanTextSize}px` }"
                >
                  {{ emptyMessage }}
                </td>
              </tr>
              <tr
                v-for="(row, ri) in rows"
                :key="`${row.prov}-${ri}`"
                class="border-t border-slate-200/90"
              >
                <td class="align-top px-3 py-2.5 bg-white/80">
                  <span
                    class="font-bold underline underline-offset-[3px]"
                    :style="{
                      color: provinceTextColor,
                      fontSize: `${provinceTextSize}px`,
                    }"
                  >
                    {{ row.prov }}
                  </span>
                </td>
                <td
                  v-for="(lines, ci) in row.cells"
                  :key="ci"
                  class="align-top px-3 py-2.5 bg-white/80"
                  :style="{ color: districtTextColor }"
                >
                  <template v-if="lines && lines.length">
                    <div
                      v-for="(line, li) in lines"
                      :key="li"
                      class="mb-1.5 last:mb-0"
                    >
                      <template v-if="line.includes(':')">
                        <strong
                          class="font-bold"
                          :style="{ fontSize: `${kabupatenTextSize}px` }"
                          >{{ line.slice(0, line.indexOf(':') + 1) }}</strong
                        ><span
                          :style="{ fontSize: `${kecamatanTextSize}px` }"
                          >{{ line.slice(line.indexOf(':') + 1) }}</span
                        >
                      </template>
                      <template v-else>
                        <span :style="{ fontSize: `${kecamatanTextSize}px` }">{{
                          line
                        }}</span>
                      </template>
                    </div>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
