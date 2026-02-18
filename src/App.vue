<script setup lang="ts">
import { onMounted } from "vue";
import { useWeather } from "@/composables/useWeather";
import CurrentWeather from "@/components/CurrentWeather.vue";
import ForecastSection from "@/components/ForecastSection.vue";
import WeatherDetails from "@/components/WeatherDetails.vue";
import ErrorMessage from "@/components/ErrorMessage.vue";
import LoadingSkeleton from "@/components/LoadingSkeleton.vue";

const { loadAll, loading, error, current, city, lastUpdated } = useWeather();

function formatLastUpdated(date: Date): string {
  return date.toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });
}

onMounted(() => {
  loadAll();
});
</script>

<template>
  <div
    class="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
  >
    <header class="bg-white dark:bg-slate-800 shadow">
      <div class="container mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">Weather</h1>
          <p class="text-slate-600 dark:text-slate-400">
            {{ city.name }}, {{ city.country }}
          </p>
        </div>
        <button
          type="button"
          class="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 disabled:opacity-50"
          :disabled="loading"
          :aria-busy="loading"
          aria-label="Refresh weather"
          @click="loadAll()"
        >
          <i
            class="pi pi-refresh text-lg"
            :class="{ 'pi-spin': loading }"
            aria-hidden="true"
          />
          <span class="sr-only sm:not-sr-only">Refresh</span>
        </button>
      </div>
    </header>

    <main class="container mx-auto px-4 py-6">
      <ErrorMessage v-if="error" :message="error" :on-retry="loadAll" />

      <div
        v-if="loading"
        class="py-4"
        aria-busy="true"
        role="status"
        aria-label="Loading weather"
      >
        <LoadingSkeleton />
      </div>

      <template v-else-if="current">
        <p
          v-if="lastUpdated"
          class="text-sm text-slate-500 dark:text-slate-400 mb-4"
        >
          Last updated: {{ formatLastUpdated(lastUpdated) }}
        </p>
        <CurrentWeather :current="current" :city-name="city.name" />
        <WeatherDetails :current="current" class="mt-6" />
        <ForecastSection class="mt-8" />
      </template>

      <div
        v-else-if="!error"
        class="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 text-center"
      >
        <p class="text-slate-600 dark:text-slate-400 mb-4">
          No weather data yet.
        </p>
        <button
          type="button"
          class="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          @click="loadAll()"
        >
          Load weather
        </button>
      </div>
    </main>
  </div>
</template>
