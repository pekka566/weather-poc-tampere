import { ref, computed } from "vue";
import type {
  CurrentWeather,
  ForecastResponse,
  DayForecast,
} from "@/types/weather";
import { DEFAULT_CITY } from "@/config/cities";
import { fetchWeatherData, clearCache } from "@/api/weather";

function toDayForecasts(list: ForecastResponse["list"]): DayForecast[] {
  const byDay = new Map<
    string,
    { temps: number[]; condition: string; icon: string }
  >();
  for (const item of list) {
    const date = item.dt_txt.slice(0, 10);
    const existing = byDay.get(date);
    const temp = item.main.temp;
    const condition = item.weather[0]?.description ?? "";
    const icon = item.weather[0]?.icon ?? "01d";
    if (existing) {
      existing.temps.push(temp);
      if (!existing.condition) existing.condition = condition;
      if (!existing.icon) existing.icon = icon;
    } else {
      byDay.set(date, { temps: [temp], condition, icon });
    }
  }
  const result: DayForecast[] = [];
  const sortedDates = [...byDay.keys()].sort().slice(0, 5);
  for (const date of sortedDates) {
    const data = byDay.get(date)!;
    const temps = data.temps;
    result.push({
      date,
      tempMin: Math.min(...temps),
      tempMax: Math.max(...temps),
      condition: data.condition,
      icon: data.icon,
    });
  }
  return result;
}

// Shared state so all components using useWeather() see the same data (e.g. ForecastSection sees forecast loaded in App)
const city = ref(DEFAULT_CITY);
const current = ref<CurrentWeather | null>(null);
const forecast = ref<ForecastResponse | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const lastUpdated = ref<Date | null>(null);

const dayForecasts = computed<DayForecast[]>(() =>
  forecast.value ? toDayForecasts(forecast.value.list) : [],
);

export function useWeather() {
  let abortController: AbortController | null = null;

  async function loadAll() {
    loading.value = true;
    error.value = null;

    try {
      abortController = new AbortController();
      const [currentData, forecastData] = await fetchWeatherData(
        city.value.lat,
        city.value.lon,
        abortController.signal,
      );

      current.value = currentData;
      forecast.value = forecastData;
      lastUpdated.value = new Date();
      error.value = null;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const message = e instanceof Error ? e.message : "Failed to load weather";
      error.value = message;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Manually refresh weather data (clear cache and reload).
   */
  async function refresh() {
    clearCache();
    await loadAll();
  }

  /**
   * Set city and refresh weather data. Clears previous data to prevent stale UI.
   */
  async function setCity(newCity: typeof DEFAULT_CITY) {
    city.value = newCity;
    current.value = null;
    forecast.value = null;
    abortController?.abort();
    await loadAll();
  }

  return {
    city,
    current,
    forecast,
    dayForecasts,
    loading,
    error,
    lastUpdated,
    loadAll,
    refresh,
    setCity,
  };
}
