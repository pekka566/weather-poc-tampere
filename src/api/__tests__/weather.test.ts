/**
 * Tests for src/api/weather.ts
 * Covers caching, retry logic, and error handling
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  fetchCurrentWeather,
  fetchForecast,
  fetchWeatherData,
  clearCache,
} from "@/api/weather";

// Mock data
const mockCurrentWeather = {
  coord: { lon: 23.761, lat: 61.4978 },
  weather: [
    {
      id: 803,
      main: "Clouds",
      description: "broken clouds",
      icon: "04d",
    },
  ],
  main: {
    temp: 5,
    feels_like: 3,
    temp_min: 4,
    temp_max: 6,
    pressure: 1013,
    humidity: 72,
  },
  visibility: 10000,
  wind: { speed: 5, deg: 200 },
  clouds: { all: 75 },
  dt: 1708270800,
  sys: {
    type: 2,
    id: 2001249,
    country: "FI",
    sunrise: 1708245600,
    sunset: 1708278000,
  },
  timezone: 7200,
  id: 634963,
  name: "Tampere",
  cod: 200,
};

const mockForecast = {
  cod: "200",
  message: 0,
  cnt: 40,
  list: [
    {
      dt: 1708281600,
      main: { temp: 3, temp_min: 1, temp_max: 5, pressure: 1015, humidity: 80 },
      weather: [
        { id: 500, main: "Rain", description: "light rain", icon: "10d" },
      ],
      wind: { speed: 4, deg: 180 },
      dt_txt: "2024-02-18 15:00:00",
    },
  ],
  city: {
    id: 634963,
    name: "Tampere",
    coord: { lat: 61.4978, lon: 23.761 },
    country: "FI",
  },
};

describe("Weather API Module", () => {
  beforeEach(() => {
    clearCache();
    vi.clearAllMocks();
    // Reset import.meta.env for each test
    delete import.meta.env.VITE_OPENWEATHER_API_KEY;
  });

  describe("fetchCurrentWeather", () => {
    it("should fetch current weather from API", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => mockCurrentWeather,
      } as Response);

      const result = await fetchCurrentWeather(61.4978, 23.761);

      expect(result).toEqual(mockCurrentWeather);
      expect(fetchSpy).toHaveBeenCalledOnce();
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("weather?lat=61.4978&lon=23.761"),
        expect.any(Object),
      );
    });

    it("should cache results for 10 minutes", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: async () => mockCurrentWeather,
      } as Response);

      // First call
      const result1 = await fetchCurrentWeather(61.4978, 23.761);
      // Second call (should use cache)
      const result2 = await fetchCurrentWeather(61.4978, 23.761);

      expect(result1).toEqual(result2);
      expect(fetchSpy).toHaveBeenCalledOnce(); // Only called once, second used cache
    });

    it("should retry on network failure", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi
        .spyOn(global, "fetch")
        .mockRejectedValueOnce(new Error("Network error"))
        .mockRejectedValueOnce(new Error("Network error"))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockCurrentWeather,
        } as Response);

      const result = await fetchCurrentWeather(61.4978, 23.761);

      expect(result).toEqual(mockCurrentWeather);
      expect(fetchSpy).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    it("should throw error after max retries", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

      await expect(fetchCurrentWeather(61.4978, 23.761)).rejects.toThrow(
        "Network error",
      );
    });

    it("should throw error when API key is missing", async () => {
      // Don't set VITE_OPENWEATHER_API_KEY

      await expect(fetchCurrentWeather(61.4978, 23.761)).rejects.toThrow(
        "VITE_OPENWEATHER_API_KEY is not set",
      );
    });

    it("should throw error on HTTP status error", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      vi.spyOn(global, "fetch").mockResolvedValue({
        ok: false,
        status: 401,
      } as Response);

      await expect(fetchCurrentWeather(61.4978, 23.761)).rejects.toThrow(
        "Weather API: 401",
      );
    });

    it("should throw error on HTTP 500 server error", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      vi.spyOn(global, "fetch").mockResolvedValue({
        ok: false,
        status: 500,
      } as Response);

      await expect(fetchCurrentWeather(61.4978, 23.761)).rejects.toThrow(
        "Weather API: 500",
      );
    });
  });

  describe("fetchForecast", () => {
    it("should fetch forecast from API", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => mockForecast,
      } as Response);

      const result = await fetchForecast(61.4978, 23.761);

      expect(result).toEqual(mockForecast);
      expect(fetchSpy).toHaveBeenCalledOnce();
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("forecast?lat=61.4978&lon=23.761"),
        expect.any(Object),
      );
    });

    it("should cache forecast independently from current weather", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: async () => mockForecast,
      } as Response);

      await fetchForecast(61.4978, 23.761);
      await fetchForecast(61.4978, 23.761);

      expect(fetchSpy).toHaveBeenCalledOnce();
    });

    it("should throw error on HTTP 500 server error", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      vi.spyOn(global, "fetch").mockResolvedValue({
        ok: false,
        status: 500,
      } as Response);

      await expect(fetchForecast(61.4978, 23.761)).rejects.toThrow(
        "Forecast API: 500",
      );
    });
  });

  describe("fetchWeatherData", () => {
    it("should fetch both current and forecast in parallel", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi
        .spyOn(global, "fetch")
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockCurrentWeather,
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockForecast,
        } as Response);

      const [current, forecast] = await fetchWeatherData(61.4978, 23.761);

      expect(current).toEqual(mockCurrentWeather);
      expect(forecast).toEqual(mockForecast);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    it("should respect AbortSignal", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const controller = new AbortController();

      const fetchSpy = vi.spyOn(global, "fetch").mockImplementation(() => {
        // Simulate request receiving abort signal
        throw new DOMException("AbortError", "AbortError");
      });

      controller.abort();

      await expect(
        fetchWeatherData(61.4978, 23.761, controller.signal),
      ).rejects.toThrow();
    });
  });

  describe("clearCache", () => {
    it("should clear cached data", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: async () => mockCurrentWeather,
      } as Response);

      // Populate cache
      await fetchCurrentWeather(61.4978, 23.761);
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      // Clear cache
      clearCache();

      // Fetch again - should call API again
      await fetchCurrentWeather(61.4978, 23.761);
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe("Cache expiration", () => {
    it("should expire cached data after TTL", async () => {
      import.meta.env.VITE_OPENWEATHER_API_KEY = "test-key";
      vi.useFakeTimers();

      const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
        ok: true,
        json: async () => mockCurrentWeather,
      } as Response);

      // Fetch and cache
      await fetchCurrentWeather(61.4978, 23.761);
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      // Advance time past TTL (10 minutes + 1ms)
      vi.advanceTimersByTime(10 * 60 * 1000 + 1);

      // Fetch again - should call API again
      await fetchCurrentWeather(61.4978, 23.761);
      expect(fetchSpy).toHaveBeenCalledTimes(2);

      vi.useRealTimers();
    });
  });
});
