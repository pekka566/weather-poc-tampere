# Weather App – Specification

## Scope

- **Features:** Current weather, multi-day forecast, and full details (wind, pressure, sunrise/sunset) for **Tampere**.
- **City:** Tampere is the default and only city in the first release. Code and data structures must be ready for future city search/selection (e.g. configurable city id/name, no hardcoded city in business logic).

---

## User Stories

### US1: View current weather in Tampere

As a user, I want to see the current weather in Tampere so that I can quickly check conditions.

### US2: View multi-day forecast

As a user, I want to see a multi-day weather forecast for Tampere so that I can plan ahead.

### US3: View full weather details

As a user, I want to see detailed weather information (wind, pressure, sunrise/sunset, feels-like, humidity) so that I have a complete picture.

### US4 (future): Select another city

As a user, I want to select or search for another city so that I can check weather elsewhere. *(Out of scope for first release; architecture must allow adding this later.)*

---

## Acceptance Criteria

### US1 – Current weather in Tampere

- **Given** the app is open  
- **When** the page loads  
- **Then** the current temperature for Tampere is visible  
- **And** the current weather condition (e.g. description, icon) is visible  
- **And** the location is clearly indicated as Tampere  

### US2 – Multi-day forecast

- **Given** the app is open  
- **When** the user views the forecast section  
- **Then** a multi-day forecast (e.g. 5 days) is shown  
- **And** each day shows at least date and temperature (min/max or representative)  
- **And** forecast data is for Tampere  

### US3 – Full details

- **Given** the app is open  
- **When** the user views the details section (or current weather expanded)  
- **Then** wind speed (and optionally direction) is shown  
- **And** pressure is shown  
- **And** sunrise and sunset times are shown  
- **And** additional details such as feels-like temperature and humidity are available  

---

## Technical Outline

- **API:** Open Weather API  
  - **Current weather:** `GET /data/2.5/weather` (by city name `q=Tampere` or by lat/lon; Tampere lat/lon ~61.4978, 23.7610).  
  - **Forecast:** `GET /data/2.5/forecast` (lat/lon or city id) for 5-day / 3-hour step; aggregate or sample for daily forecast in the UI.  
- **Default city:** Tampere as default (e.g. constant or config object: name + id or lat/lon); no hardcoded city deep in components so that city selection can be added later.  
- **Frontend:** Vue 3 + TypeScript; composables for API and weather state (or Pinia if preferred); components for current weather, forecast list/cards, and details.  
- **E2E:** E2E tests are implemented with **Browser-Use + Ollama**. See [E2E tooling setup](../setup-e2e-tooling.md) for setup and the `e2e/` directory for test scripts.
