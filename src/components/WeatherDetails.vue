<script setup lang="ts">
import type { CurrentWeather } from '@/types/weather'

defineProps<{ current: CurrentWeather }>()

function formatTime(ts: number): string {
  return new Date(ts * 1000).toLocaleTimeString('en', {
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <section
    class="rounded-xl bg-white dark:bg-slate-800 shadow-lg p-6 border border-slate-200 dark:border-slate-700"
    data-testid="weather-details"
  >
    <h2 class="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-4">Details</h2>
    <ul class="grid grid-cols-2 sm:grid-cols-3 gap-4">
      <li class="flex items-center gap-2">
        <i class="pi pi-compass text-blue-600"></i>
        <span>Wind {{ Math.round(current.wind.speed) }} m/s</span>
      </li>
      <li class="flex items-center gap-2">
        <i class="pi pi-chart-line text-blue-600"></i>
        <span>Pressure {{ current.main.pressure }} hPa</span>
      </li>
      <li class="flex items-center gap-2">
        <i class="pi pi-sun text-blue-600"></i>
        <span>Sunrise {{ formatTime(current.sys.sunrise) }}</span>
      </li>
      <li class="flex items-center gap-2">
        <i class="pi pi-moon text-blue-600"></i>
        <span>Sunset {{ formatTime(current.sys.sunset) }}</span>
      </li>
      <li class="flex items-center gap-2">
        <i class="pi pi-cloud text-blue-600"></i>
        <span>Humidity {{ current.main.humidity }}%</span>
      </li>
    </ul>
  </section>
</template>
