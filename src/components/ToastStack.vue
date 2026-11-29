<script setup lang="ts">
import type { ToastItem } from '@/lib/types'

defineProps<{
  toasts: ToastItem[]
}>()

const colors: Record<ToastItem['type'], string> = {
  info: 'bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]',
  success:
    'bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[color-mix(in_srgb,var(--success)_40%,var(--border-subtle))]',
  warning:
    'bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[color-mix(in_srgb,var(--warning)_40%,var(--border-subtle))]',
  error:
    'bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[color-mix(in_srgb,var(--danger)_40%,var(--border-subtle))]',
}

const icons: Record<ToastItem['type'], string> = {
  info: 'fa-circle-info text-[var(--info)]',
  success: 'fa-circle-check text-[var(--success)]',
  warning: 'fa-triangle-exclamation text-[var(--warning)]',
  error: 'fa-circle-xmark text-[var(--danger)]',
}
</script>

<template>
  <div
    class="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
  >
    <div
      v-for="t in toasts"
      :key="t.id"
      class="pointer-events-auto flex items-start gap-2.5 rounded-[var(--radius-lg)] border px-4 py-3 text-xs font-medium shadow-[var(--shadow-md)] transition-opacity duration-[var(--duration-default)] motion-reduce:transition-none"
      :class="colors[t.type]"
    >
      <i class="fa-solid mt-0.5" :class="icons[t.type]" />
      <div class="flex-1 leading-relaxed">{{ t.message }}</div>
    </div>
  </div>
</template>
