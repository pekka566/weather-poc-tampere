/**
 * Weather API module – handles all Open Weather API calls with caching and retry logic.
 * Keeps API key access and request handling in one place for easier testing and maintenance.
 */
import type { CurrentWeather, ForecastResponse } from "@/types/weather";

const API_BASE = "https://api.openweathermap.org/data/2.5";
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

function getApiKey(): string {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key) throw new Error("VITE_OPENWEATHER_API_KEY is not set in .env");
  return key;
}

function getCacheKey(
  type: "current" | "forecast",
  lat: number,
  lon: number,
): string {
  return `${type}:${lat},${lon}`;
}

function getCachedData<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;

  const age = Date.now() - entry.timestamp;
  if (age > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }

  return entry.data;
}

function setCachedData<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

function clearCache(): void {
  cache.clear();
}

/**
 * Fetch current weather with retry logic and caching.
 */
async function fetchCurrentWeather(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<CurrentWeather> {
  const cacheKey = getCacheKey("current", lat, lon);
  const cached = getCachedData<CurrentWeather>(cacheKey);
  if (cached) return cached;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const key = getApiKey();
      const url = `${API_BASE}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${key}`;
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`Weather API: ${res.status}`);
      const data = (await res.json()) as CurrentWeather;
      setCachedData(cacheKey, data);
      return data;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") throw e;
      lastError = e instanceof Error ? e : new Error("Failed to load weather");
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }

  throw lastError || new Error("Failed to load weather after retries");
}

/**
 * Fetch 5-day forecast with retry logic and caching.
 */
async function fetchForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<ForecastResponse> {
  const cacheKey = getCacheKey("forecast", lat, lon);
  const cached = getCachedData<ForecastResponse>(cacheKey);
  if (cached) return cached;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const key = getApiKey();
      const url = `${API_BASE}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${key}`;
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`Forecast API: ${res.status}`);
      const data = (await res.json()) as ForecastResponse;
      setCachedData(cacheKey, data);
      return data;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") throw e;
      lastError = e instanceof Error ? e : new Error("Failed to load forecast");
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }

  throw lastError || new Error("Failed to load forecast after retries");
}

/**
 * Fetch both current weather and forecast in parallel.
 */
async function fetchWeatherData(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<[CurrentWeather, ForecastResponse]> {
  return Promise.all([
    fetchCurrentWeather(lat, lon, signal),
    fetchForecast(lat, lon, signal),
  ]);
}

export {
  fetchCurrentWeather,
  fetchForecast,
  fetchWeatherData,
  clearCache,
  getCacheKey,
};
