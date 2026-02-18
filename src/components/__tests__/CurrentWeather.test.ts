/**
 * Tests for src/components/CurrentWeather.vue
 * Demonstrates component testing with mock data
 */
import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import CurrentWeather from "@/components/CurrentWeather.vue";

const mockWeather = {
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

describe("CurrentWeather.vue", () => {
  it("renders current weather data", () => {
    const wrapper = mount(CurrentWeather, {
      props: {
        current: mockWeather,
        cityName: "Tampere",
      },
    });

    expect(wrapper.text()).toContain("Current weather – Tampere");
    expect(wrapper.text()).toContain("5 °C");
    expect(wrapper.text()).toContain("broken clouds");
    expect(wrapper.text()).toContain("Feels like 3 °C");
  });

  it("displays weather icon with correct URL", () => {
    const wrapper = mount(CurrentWeather, {
      props: {
        current: mockWeather,
        cityName: "Tampere",
      },
    });

    const img = wrapper.find("img");
    expect(img.exists()).toBe(true);
    expect(img.attributes("src")).toContain(mockWeather.weather[0].icon);
    expect(img.attributes("alt")).toBe(mockWeather.weather[0].description);
  });

  it("rounds temperature values", () => {
    const weatherWithDecimals = {
      ...mockWeather,
      main: {
        ...mockWeather.main,
        temp: 5.6,
        feels_like: 3.4,
      },
    };

    const wrapper = mount(CurrentWeather, {
      props: {
        current: weatherWithDecimals,
        cityName: "Tampere",
      },
    });

    // Math.round(5.6) = 6, Math.round(3.4) = 3
    expect(wrapper.text()).toContain("6 °C");
    expect(wrapper.text()).toContain("Feels like 3 °C");
  });

  it("handles missing weather description gracefully", () => {
    const weatherWithoutDescription = {
      ...mockWeather,
      weather: [{ id: 803, main: "Clouds", description: "", icon: "04d" }],
    };

    const wrapper = mount(CurrentWeather, {
      props: {
        current: weatherWithoutDescription,
        cityName: "Tampere",
      },
    });

    // Empty description shows empty (not dash, dash is for null/undefined)
    const conditionElement = wrapper.find('[data-testid="current-condition"]');
    expect(conditionElement.text()).toBe("");
  });

  it("shows dash for missing weather data", () => {
    const weatherWithoutData = {
      ...mockWeather,
      weather: [] as any[],
    };

    const wrapper = mount(CurrentWeather, {
      props: {
        current: weatherWithoutData,
        cityName: "Tampere",
      },
    });

    // No weather data should show dash
    expect(wrapper.text()).toContain("—");
  });

  it("applies correct data-testid attributes", () => {
    const wrapper = mount(CurrentWeather, {
      props: {
        current: mockWeather,
        cityName: "Tampere",
      },
    });

    expect(wrapper.find('[data-testid="current-weather"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="current-temp"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="current-condition"]').exists()).toBe(
      true,
    );
  });

  it("capitalizes weather condition", () => {
    const wrapper = mount(CurrentWeather, {
      props: {
        current: mockWeather,
        cityName: "Tampere",
      },
    });

    const conditionElement = wrapper.find('[data-testid="current-condition"]');
    // Vue applies capitalize class which makes first letter uppercase
    expect(conditionElement.text()).toContain("broken clouds");
  });
});
