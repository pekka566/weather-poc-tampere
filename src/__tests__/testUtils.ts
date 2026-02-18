/**
 * Test utilities and mock data for reuse across tests
 */
import type {
  CurrentWeather,
  ForecastResponse,
  ForecastItem,
} from "@/types/weather";

/**
 * Factory function to create mock CurrentWeather data with overrides
 */
export function createMockCurrentWeather(
  overrides: Partial<CurrentWeather> = {},
): CurrentWeather {
  return {
    coord: { lon: 23.761, lat: 61.4978 },
    weather: [
      {
        id: 803,
        main: "Clouds",
        description: "broken clouds",
        icon: "04d",
      },
    ],
    base: "stations",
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
    ...overrides,
  };
}

/**
 * Factory function to create mock ForecastItem data with overrides
 */
export function createMockForecastItem(
  dateStr: string = "2024-02-18",
  overrides: Partial<ForecastItem> = {},
): ForecastItem {
  return {
    dt: 1708281600,
    main: {
      temp: 3,
      feels_like: 1,
      temp_min: 1,
      temp_max: 5,
      pressure: 1015,
      humidity: 80,
    },
    weather: [
      {
        id: 500,
        main: "Rain",
        description: "light rain",
        icon: "10d",
      },
    ],
    wind: { speed: 4, deg: 180 },
    dt_txt: `${dateStr} 15:00:00`,
    ...overrides,
  };
}

/**
 * Factory function to create mock ForecastResponse data with overrides
 */
export function createMockForecast(
  overrides: Partial<ForecastResponse> = {},
): ForecastResponse {
  return {
    cod: "200",
    message: 0,
    cnt: 40,
    list: [
      createMockForecastItem("2024-02-18"),
      createMockForecastItem("2024-02-19", {
        weather: [
          {
            id: 800,
            main: "Clear",
            description: "clear sky",
            icon: "01d",
          },
        ],
        main: {
          temp: 2,
          feels_like: 0,
          temp_min: 0,
          temp_max: 4,
          pressure: 1018,
          humidity: 75,
        },
      }),
      createMockForecastItem("2024-02-20", {
        weather: [
          {
            id: 803,
            main: "Clouds",
            description: "broken clouds",
            icon: "04d",
          },
        ],
      }),
      createMockForecastItem("2024-02-21"),
      createMockForecastItem("2024-02-22"),
    ],
    city: {
      id: 634963,
      name: "Tampere",
      coord: { lat: 61.4978, lon: 23.761 },
      country: "FI",
    },
    ...overrides,
  };
}

/**
 * Mock fetch response helper
 */
export function createMockFetchResponse<T>(
  data: T,
  ok = true,
  status = 200,
): Response {
  return {
    ok,
    status,
    json: async () => data,
  } as Response;
}
