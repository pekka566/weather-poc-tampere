# Weather App (Tampere)

Vue 3 + TypeScript weather application using the Open Weather API. Shows current weather, 5-day forecast, and details (wind, pressure, sunrise/sunset) for Tampere.

## Setup

1. Copy `.env.example` to `.env` and set `VITE_OPENWEATHER_API_KEY` (get a key from [OpenWeather](https://openweathermap.org/api)).
2. Install and run:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173).

## E2E tests (Browser-Use + Ollama)

See [docs/setup-e2e-tooling.md](docs/setup-e2e-tooling.md) for installing Ollama and Browser-Use. Then start the dev server and run:

```bash
python e2e/weather_app_test.py
```

## Specs

See [docs/specs/weather-app-spec.md](docs/specs/weather-app-spec.md) for user stories and acceptance criteria.
