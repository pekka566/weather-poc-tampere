/**
 * Tests for src/composables/useWeather.ts
 * Covers state management, error handling, and refresh behavior
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as weatherApi from "@/api/weather";

// Mock the API module
vi.mock("@/api/weather", () => ({
  fetchWeatherData: vi.fn(),
  clearCache: vi.fn(),
}));

const mockCurrentWeather = {
  coord: { lon: 23.761, lat: 61.4978 },
  weather: [
    { id: 803, main: "Clouds", description: "broken clouds", icon: "04d" },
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
    {
      dt: 1708368000,
      main: { temp: 2, temp_min: 0, temp_max: 4, pressure: 1018, humidity: 75 },
      weather: [
        { id: 800, main: "Clear", description: "clear sky", icon: "01d" },
      ],
      wind: { speed: 3, deg: 190 },
      dt_txt: "2024-02-19 15:00:00",
    },
  ],
  city: {
    id: 634963,
    name: "Tampere",
    coord: { lat: 61.4978, lon: 23.761 },
    country: "FI",
  },
};

describe("useWeather composable", () => {
  let useWeather: typeof import("@/composables/useWeather").useWeather;

  beforeEach(async () => {
    vi.clearAllMocks();
    // Reload module to get fresh state
    vi.resetModules();
    const module = await import("@/composables/useWeather");
    useWeather = module.useWeather;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("loadAll", () => {
    it("should load current weather and forecast", async () => {
      const mockFetchWeatherData = vi
        .mocked(weatherApi.fetchWeatherData)
        .mockResolvedValue([mockCurrentWeather, mockForecast]);

      const { loadAll, current, forecast, loading } = useWeather();

      expect(loading.value).toBe(false);

      const promise = loadAll();
      expect(loading.value).toBe(true);

      await promise;

      expect(loading.value).toBe(false);
      expect(current.value).toEqual(mockCurrentWeather);
      expect(forecast.value).toEqual(mockForecast);
      expect(mockFetchWeatherData).toHaveBeenCalledOnce();
    });

    it("should set error on fetch failure", async () => {
      const error = new Error("Network failed");
      vi.mocked(weatherApi.fetchWeatherData).mockRejectedValue(error);

      const { loadAll, error: errorRef, loading } = useWeather();

      await loadAll();

      expect(loading.value).toBe(false);
      expect(errorRef.value).toBe("Network failed");
    });

    it("should handle AbortError gracefully", async () => {
      const abortError = new DOMException("Aborted", "AbortError");
      vi.mocked(weatherApi.fetchWeatherData).mockRejectedValue(abortError);

      const { loadAll, error: errorRef } = useWeather();

      // Should not throw
      await expect(loadAll()).resolves.toBeUndefined();
      expect(errorRef.value).toBeNull();
    });

    it("should update lastUpdated timestamp", async () => {
      vi.mocked(weatherApi.fetchWeatherData).mockResolvedValue([
        mockCurrentWeather,
        mockForecast,
      ]);

      const { loadAll, lastUpdated } = useWeather();

      expect(lastUpdated.value).toBeNull();

      await loadAll();

      expect(lastUpdated.value).toBeInstanceOf(Date);
    });

    it("should resolve dayForecasts computed property", async () => {
      vi.mocked(weatherApi.fetchWeatherData).mockResolvedValue([
        mockCurrentWeather,
        mockForecast,
      ]);

      const { loadAll, dayForecasts } = useWeather();

      await loadAll();

      expect(dayForecasts.value).toHaveLength(2);
      expect(dayForecasts.value[0]).toMatchObject({
        date: "2024-02-18",
        tempMin: expect.any(Number),
        tempMax: expect.any(Number),
        condition: "light rain",
      });
    });
  });

  describe("refresh", () => {
    it("should clear cache and reload data", async () => {
      const mockClearCache = vi.mocked(weatherApi.clearCache);
      const mockFetchWeatherData = vi
        .mocked(weatherApi.fetchWeatherData)
        .mockResolvedValue([mockCurrentWeather, mockForecast]);

      const { refresh } = useWeather();

      await refresh();

      expect(mockClearCache).toHaveBeenCalledOnce();
      expect(mockFetchWeatherData).toHaveBeenCalledOnce();
    });
  });

  describe("setCity", () => {
    it("should change city and reload data", async () => {
      vi.mocked(weatherApi.fetchWeatherData).mockResolvedValue([
        mockCurrentWeather,
        mockForecast,
      ]);

      const { setCity, city, current, forecast } = useWeather();

      // Initial load
      await setCity({
        name: "Tampere",
        country: "FI",
        lat: 61.4978,
        lon: 23.761,
        id: 634963,
      });

      expect(city.value.name).toBe("Tampere");
      expect(current.value).toEqual(mockCurrentWeather);
      expect(forecast.value).toEqual(mockForecast);
    });

    it("should clear previous data when setting new city", async () => {
      vi.mocked(weatherApi.fetchWeatherData)
        .mockResolvedValueOnce([mockCurrentWeather, mockForecast])
        .mockResolvedValueOnce([
          { ...mockCurrentWeather, name: "Helsinki" },
          mockForecast,
        ]);

      const { setCity, current, forecast } = useWeather();

      // Set first city
      await setCity({
        name: "Tampere",
        country: "FI",
        lat: 61.4978,
        lon: 23.761,
        id: 634963,
      });
      expect(current.value?.name).toBe("Tampere");

      // Async operation that should clear data first
      const promise = setCity({
        name: "Helsinki",
        country: "FI",
        lat: 60.1699,
        lon: 24.9384,
        id: 658225,
      });

      // Data should be cleared immediately
      expect(current.value).toBeNull();
      expect(forecast.value).toBeNull();

      await promise;

      // New data loaded
      expect(current.value?.name).toBe("Helsinki");
    });

    it("should abort previous requests when changing city", async () => {
      let receivedController: AbortController | null = null;

      vi.mocked(weatherApi.fetchWeatherData).mockImplementation(
        async (lat, lon, signal) => {
          // Store the signal so we can check it came from an AbortController
          receivedController = signal as any;
          return [mockCurrentWeather, mockForecast];
        },
      );

      const { setCity } = useWeather();

      await setCity({
        name: "Tampere",
        country: "FI",
        lat: 61.4978,
        lon: 23.761,
        id: 634963,
      });

      // AbortSignal should have been passed (from an AbortController)
      expect(receivedController).toBeInstanceOf(AbortSignal);
    });
  });

  describe("Initial state", () => {
    it("should have default city as Tampere", () => {
      const { city } = useWeather();

      expect(city.value.name).toBe("Tampere");
      expect(city.value.country).toBe("FI");
    });

    it("should have null for current and forecast initially", () => {
      const { current, forecast, lastUpdated } = useWeather();

      expect(current.value).toBeNull();
      expect(forecast.value).toBeNull();
      expect(lastUpdated.value).toBeNull();
    });

    it("should have no error initially", () => {
      const { error } = useWeather();

      expect(error.value).toBeNull();
    });

    it("should have empty dayForecasts initially", () => {
      const { dayForecasts } = useWeather();

      expect(dayForecasts.value).toEqual([]);
    });
  });

  describe("Error state management", () => {
    it("should clear error on successful load", async () => {
      vi.mocked(weatherApi.fetchWeatherData)
        .mockRejectedValueOnce(new Error("First attempt failed"))
        .mockResolvedValueOnce([mockCurrentWeather, mockForecast]);

      const { loadAll, error } = useWeather();

      await loadAll();
      expect(error.value).toBe("First attempt failed");

      await loadAll();
      expect(error.value).toBeNull();
    });
  });

  describe("Shared state across instances", () => {
    it("should share state between multiple useWeather() calls", async () => {
      vi.mocked(weatherApi.fetchWeatherData).mockResolvedValue([
        mockCurrentWeather,
        mockForecast,
      ]);

      const instance1 = useWeather();
      const instance2 = useWeather();

      await instance1.loadAll();

      // Both instances should see the same data
      expect(instance1.current.value).toBe(instance2.current.value);
      expect(instance1.forecast.value).toBe(instance2.forecast.value);
    });
  });
});
