<script setup lang="ts">
import type { CurrentWeather } from '@/types/weather'

defineProps<{
  current: CurrentWeather
  cityName: string
}>()

function iconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`
}
</script>

<template>
  <section
    class="rounded-xl bg-white dark:bg-slate-800 shadow-lg p-6 border border-slate-200 dark:border-slate-700"
    data-testid="current-weather"
  >
    <h2 class="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-4">
      Current weather – {{ cityName }}
    </h2>
    <div class="flex flex-wrap items-center gap-6">
      <img
        :src="iconUrl(current.weather[0]?.icon ?? '01d')"
        :alt="current.weather[0]?.description"
        class="w-20 h-20"
      />
      <div>
        <p class="text-4xl font-bold" data-testid="current-temp">
          {{ Math.round(current.main.temp) }} °C
        </p>
        <p class="text-slate-600 dark:text-slate-400 capitalize" data-testid="current-condition">
          {{ current.weather[0]?.description ?? '—' }}
        </p>
        <p class="text-sm text-slate-500 dark:text-slate-500">
          Feels like {{ Math.round(current.main.feels_like) }} °C
        </p>
      </div>
    </div>
  </section>
</template>
