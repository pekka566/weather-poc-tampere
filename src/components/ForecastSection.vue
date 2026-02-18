<script setup lang="ts">
import { useWeather } from '@/composables/useWeather'
import ForecastChart from '@/components/ForecastChart.vue'

const { dayForecasts } = useWeather()

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}
</script>

<template>
  <section
    class="rounded-xl bg-white dark:bg-slate-800 shadow-lg p-6 border border-slate-200 dark:border-slate-700"
    data-testid="forecast-section"
  >
    <h2 class="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-4">5-day forecast</h2>
    <div class="space-y-4">
      <div
        v-for="(day, i) in dayForecasts"
        :key="day.date"
        class="flex items-center justify-between py-2 border-b border-slate-200 dark:border-slate-700 last:border-0"
        :data-testid="`forecast-day-${i}`"
      >
        <span class="font-medium">{{ formatDate(day.date) }}</span>
        <span class="text-slate-600 dark:text-slate-400 capitalize text-sm">{{ day.condition }}</span>
        <span class="font-semibold">{{ Math.round(day.tempMin) }}° – {{ Math.round(day.tempMax) }}°</span>
      </div>
    </div>
    <ForecastChart v-if="dayForecasts.length" :day-forecasts="dayForecasts" class="mt-6" />
  </section>
</template>
