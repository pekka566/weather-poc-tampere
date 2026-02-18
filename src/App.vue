<script setup lang="ts">
import { onMounted } from 'vue'
import { useWeather } from '@/composables/useWeather'
import CurrentWeather from '@/components/CurrentWeather.vue'
import ForecastSection from '@/components/ForecastSection.vue'
import WeatherDetails from '@/components/WeatherDetails.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'

const { loadAll, loading, error, current, city } = useWeather()

onMounted(() => {
  loadAll()
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <header class="bg-white dark:bg-slate-800 shadow">
        <div class="container mx-auto px-4 py-4">
          <h1 class="text-2xl font-bold">Weather</h1>
          <p class="text-slate-600 dark:text-slate-400">{{ city.name }}, {{ city.country }}</p>
        </div>
      </header>

      <main class="container mx-auto px-4 py-6">
        <ErrorMessage v-if="error" :message="error" />

        <div v-if="loading && !current" class="flex justify-center py-12">
          <i class="pi pi-spin pi-spinner text-4xl text-blue-600"></i>
        </div>

        <template v-else-if="current">
          <CurrentWeather :current="current" :city-name="city.name" />
          <WeatherDetails :current="current" class="mt-6" />
          <ForecastSection class="mt-8" />
        </template>
      </main>
    </div>
</template>
