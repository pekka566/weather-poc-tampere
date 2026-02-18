<script setup lang="ts">
defineProps<{
  message: string;
  onRetry?: () => void;
}>();
</script>

<template>
  <div
    class="rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3"
    role="alert"
    aria-live="polite"
    aria-atomic="true"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span class="flex-1 min-w-0">{{ message }}</span>
      <button
        v-if="onRetry"
        type="button"
        class="shrink-0 px-3 py-1.5 rounded-md bg-red-200 dark:bg-red-800/50 hover:bg-red-300 dark:hover:bg-red-800 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        @click="onRetry()"
      >
        Retry
      </button>
    </div>
  </div>
</template>
