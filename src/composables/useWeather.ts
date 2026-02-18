import { ref, computed } from 'vue'
import type { CurrentWeather, ForecastResponse, DayForecast } from '@/types/weather'
import { DEFAULT_CITY } from '@/config/cities'

const API_BASE = 'https://api.openweathermap.org/data/2.5'

function getApiKey(): string {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY
  if (!key) throw new Error('VITE_OPENWEATHER_API_KEY is not set in .env')
  return key
}

function toDayForecasts(list: ForecastResponse['list']): DayForecast[] {
  const byDay = new Map<string, { temps: number[]; condition: string; icon: string }>()
  for (const item of list) {
    const date = item.dt_txt.slice(0, 10)
    const existing = byDay.get(date)
    const temp = item.main.temp
    const condition = item.weather[0]?.description ?? ''
    const icon = item.weather[0]?.icon ?? '01d'
    if (existing) {
      existing.temps.push(temp)
      if (!existing.condition) existing.condition = condition
      if (!existing.icon) existing.icon = icon
    } else {
      byDay.set(date, { temps: [temp], condition, icon })
    }
  }
  const result: DayForecast[] = []
  const sortedDates = [...byDay.keys()].sort().slice(0, 5)
  for (const date of sortedDates) {
    const data = byDay.get(date)!
    const temps = data.temps
    result.push({
      date,
      tempMin: Math.min(...temps),
      tempMax: Math.max(...temps),
      condition: data.condition,
      icon: data.icon,
    })
  }
  return result
}

// Shared state so all components using useWeather() see the same data (e.g. ForecastSection sees forecast loaded in App)
const city = ref(DEFAULT_CITY)
const current = ref<CurrentWeather | null>(null)
const forecast = ref<ForecastResponse | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const dayForecasts = computed<DayForecast[]>(() =>
  forecast.value ? toDayForecasts(forecast.value.list) : []
)

export function useWeather() {

  async function fetchCurrent() {
    loading.value = true
    error.value = null
    try {
      const key = getApiKey()
      const url = `${API_BASE}/weather?lat=${city.value.lat}&lon=${city.value.lon}&units=metric&appid=${key}`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Weather API: ${res.status}`)
      current.value = (await res.json()) as CurrentWeather
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load weather'
    } finally {
      loading.value = false
    }
  }

  async function fetchForecast() {
    loading.value = true
    error.value = null
    try {
      const key = getApiKey()
      const url = `${API_BASE}/forecast?lat=${city.value.lat}&lon=${city.value.lon}&units=metric&appid=${key}`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Forecast API: ${res.status}`)
      forecast.value = (await res.json()) as ForecastResponse
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load forecast'
    } finally {
      loading.value = false
    }
  }

  async function loadAll() {
    await Promise.all([fetchCurrent(), fetchForecast()])
  }

  return {
    city,
    current,
    forecast,
    dayForecasts,
    loading,
    error,
    fetchCurrent,
    fetchForecast,
    loadAll,
  }
}
