<script setup lang="ts">
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import type { DayForecast } from '@/types/weather'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const props = defineProps<{ dayForecasts: DayForecast[] }>()

const chartData = computed(() => ({
  labels: props.dayForecasts.map((d) =>
    new Date(d.date + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' })
  ),
  datasets: [
    {
      label: 'Max °C',
      data: props.dayForecasts.map((d) => Math.round(d.tempMax)),
      backgroundColor: 'rgba(59, 130, 246, 0.6)',
    },
    {
      label: 'Min °C',
      data: props.dayForecasts.map((d) => Math.round(d.tempMin)),
      backgroundColor: 'rgba(148, 163, 184, 0.6)',
    },
  ],
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: { beginAtZero: false },
  },
}
</script>

<template>
  <div class="h-64" data-testid="forecast-chart">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>
