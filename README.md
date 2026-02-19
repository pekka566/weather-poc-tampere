# Weather App (Tampere)

Vue 3 + TypeScript weather application using the Open Weather API. Shows current weather, 5-day forecast, and details (wind, pressure, sunrise/sunset) for Tampere.

## Setup

1. Copy `.env.example` to `.env` and set `VITE_OPENWEATHER_API_KEY` (get a key from [OpenWeather](https://openweathermap.org/api)).
   - **⚠️ Important**: Never commit `.env` to version control. The `.env` file is in `.gitignore`.
2. Install and run:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173).

## Features

- **Current weather** with temperature, conditions, and "feels like" info
- **5-day forecast** with min/max temperatures and conditions
- **Weather details**: wind speed, pressure, humidity, sunrise/sunset times
- **Weather chart**: Bar chart showing temperature trends
- **Smart caching**: API responses cached for 10 minutes to reduce requests
- **Automatic retries**: Up to 2 retries on network failures
- **Dark mode support**

## Architecture

### API Layer (`src/api/weather.ts`)

The dedicated API module handles:

- OpenWeather API calls with retry logic
- Response caching (10-minute TTL)
- Type-safe responses based on `src/types/weather.ts`

Benefits:

- Centralized API key management
- Easier to test (mock a single module)
- Simple to switch to a backend proxy in production
- Clear separation between API and UI logic

### Composable (`src/composables/useWeather.ts`)

The `useWeather()` composable manages:

- Shared state (city, current weather, forecast)
- State derived from API responses (5-day aggregated forecast)
- Loading/error states
- Manual refresh capability

## Production Considerations

### API Key Security

**Current approach (development only):**

- `VITE_OPENWEATHER_API_KEY` is embedded in the frontend bundle
- This is acceptable for development/hobby projects but **not recommended for production**

**Recommended for production:**

1. Create a simple backend service (Node.js, Python, etc.):
   ```
   GET /api/weather?lat=61.49&lon=23.76
   GET /api/forecast?lat=61.49&lon=23.76
   ```
2. Backend holds the API key (server-side only)
3. Frontend calls your backend, which proxies to OpenWeather
4. Benefits:
   - API key never exposed to browsers or network traffic
   - Rate limiting and request validation server-side
   - Easy to migrate to a different weather provider

### Caching

- Responses are cached in memory for 10 minutes
- Useful for single-page app session; consider adding IndexedDB or service worker caching for offline support

### API Limits

- [OpenWeather free tier](https://openweathermap.org/api) allows ~60 calls/min
- The app makes 2 calls per location on load (current + forecast); with caching, repeat visits are cached

## Testing

### Unit Tests

Run unit tests with Vitest:

```bash
pnpm test           # Watch mode (development)
pnpm test:run       # Run once and exit (CI)
pnpm test:ui        # Interactive UI dashboard
```

Tests cover:

- **API module** (`src/api/weather.ts`): caching, retry logic, error handling
- **Composable** (`src/composables/useWeather.ts`): state management, city selection, refresh
- **Components**: data rendering and accessibility

See [docs/TESTING.md](docs/TESTING.md) for comprehensive testing guide, patterns, and how to add new tests.

## E2E tests (Browser-Use + Ollama)

See [docs/setup-e2e-tooling.md](docs/setup-e2e-tooling.md) for installing Ollama and Browser-Use. Then start the dev server and run:

```bash
# Run all E2E tests (verifies app structure and data display)
python e2e/weather_app_test.py
```

**E2E test coverage:**

- ✅ **App loads**: Weather data displays correctly
- ✅ **App structure**: All sections present (current, details, forecast, chart)
- ✅ **Forecast accuracy**: 5-day forecast shows correct format (date, condition, temp range)

**How it works:**

- Tests use Browser-Use LLM agent to interact with real app
- Agent verifies realistic user interactions (navigating, reading text, checking layouts)
- Fixture files (e2e/fixtures/) document expected API responses for reference
- Unit tests cover error scenarios (401, 500, network errors)
- E2E tests focus on happy path integration with real browser

**Note:** See [docs/TESTING.md](docs/TESTING.md) for detailed testing strategy and fixture structure.

**Note:** Error handling is comprehensively tested in unit tests too. E2E tests verify integration with real browser interaction. See [docs/TESTING.md](docs/TESTING.md) for test coverage details.

## Specs

See [docs/specs/weather-app-spec.md](docs/specs/weather-app-spec.md) for user stories and acceptance criteria.

## Troubleshooting

**"Only spinning icon, no data":**

- Check that `VITE_OPENWEATHER_API_KEY` is set in `.env`
- Verify the key is valid and has API quota
- Check browser console for errors (F12 → Console)

**Network errors:**

- The app retries twice automatically; if errors persist, check your internet connection
- Verify [openweathermap.org](https://openweathermap.org) is accessible

**CORS errors:**

- OpenWeather API is called directly from the browser (CORS-enabled)
- If you see CORS errors, migrate to a backend proxy (see "Production Considerations")
