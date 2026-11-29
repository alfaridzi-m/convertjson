<script setup lang="ts">
import { ref } from 'vue'

const PASSWORD = 'maritimbanjir'
const AUTH_KEY = 'bmkg-rob-auth'

const emit = defineEmits<{
  authenticated: []
}>()

const password = ref('')
const error = ref('')
const shake = ref(false)

function submit() {
  if (password.value === PASSWORD) {
    sessionStorage.setItem(AUTH_KEY, '1')
    error.value = ''
    emit('authenticated')
    return
  }

  error.value = 'Password salah. Coba lagi.'
  shake.value = true
  password.value = ''
  setTimeout(() => {
    shake.value = false
  }, 400)
}
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center bg-[var(--surface-0)] px-4"
  >
    <form
      class="w-full max-w-sm rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-6 shadow-[var(--shadow-md)] sm:p-8"
      :class="{ 'animate-shake': shake }"
      @submit.prevent="submit"
    >
      <label class="ui-label" for="auth-password">Password</label>
      <input
        id="auth-password"
        v-model="password"
        type="password"
        autocomplete="current-password"
        autofocus
        class="ui-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:border-[var(--text-muted)] active:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
        placeholder="••••••••"
      />

      <p v-if="error" class="mt-2 text-sm text-[var(--danger)]">{{ error }}</p>

      <button
        type="submit"
        class="ui-btn ui-btn-primary mt-5 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-0)] hover:brightness-110 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 transition-colors motion-reduce:transition-none motion-reduce:transform-none"
      >
        Masuk
      </button>
    </form>
  </div>
</template>

<style scoped>
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20%,
  60% {
    transform: translateX(-6px);
  }
  40%,
  80% {
    transform: translateX(6px);
  }
}

.animate-shake {
  animation: shake 0.4s ease;
}

@media (prefers-reduced-motion: reduce) {
  .animate-shake {
    animation: none;
  }
}
</style>
