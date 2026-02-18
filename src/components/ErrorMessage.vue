<script setup lang="ts">
defineProps<{ message: string }>()
</script>

<template>
  <div
    class="rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3"
    role="alert"
  >
    {{ message }}
  </div>
</template>
