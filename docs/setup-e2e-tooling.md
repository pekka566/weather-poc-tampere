# E2E Tooling Setup: Browser-Use + Ollama

This project uses **Browser-Use** (AI-driven browser automation) with **Ollama** (local LLM) for end-to-end tests. No cloud API key is required for E2E.

---

## Prerequisites

- **Python 3.11+** (or [uv](https://docs.astral.sh/uv/) for environment management)
- **Ollama** installed from [ollama.com](https://ollama.com)
- **Node.js** (Vue dev server must be running when you run E2E tests)

---

## 1. Ollama

1. Install Ollama from [ollama.com](https://ollama.com). The server usually starts automatically after install.

2. Start the server if needed:
   ```bash
   ollama serve
   ```

3. Pull a model suitable for browser automation (this project uses qwen2.5:14b):
   ```bash
   ollama pull qwen2.5:14b
   ```
   Alternatively: `ollama pull llama3.1:8b` (then set the model in `e2e/weather_app_test.py`).

---

## 2. Browser-Use (Python environment)

### Option A – uv (recommended)

From the project root:

```bash
cd <project-root>
uv venv --python 3.11
source .venv/bin/activate   # Windows: .venv\Scripts\activate
uv add browser-use
uv sync
uvx browser-use install     # installs Chromium for Playwright
```

### Option B – pip + venv

```bash
python3.11 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install browser-use
playwright install chromium
```

---

## 3. E2E test layout

- **Directory:** `e2e/` at project root (Python E2E separate from Vue).
- **Config:** Base URL for the app (e.g. `http://localhost:5173` for Vite). Set via `e2e/config.py` or environment variable `APP_BASE_URL` (default: `http://localhost:5173`).
- **Test files:** `e2e/weather_app_test.py` (Browser-Use + ChatOllama); optional `e2e/conftest.py` if using pytest for lifecycle.

---

## 4. Running E2E tests

1. Start the Vue dev server in one terminal:
   ```bash
   pnpm dev
   # or: npm run dev
   ```

2. In another terminal, from the project root, activate the Python env and run the test:
   ```bash
   source .venv/bin/activate   # or: .venv\Scripts\activate on Windows
   python e2e/weather_app_test.py
   ```
   To override the app URL:
   ```bash
   APP_BASE_URL=http://localhost:5173 python e2e/weather_app_test.py
   ```

No API keys are required for Ollama; everything runs locally.

---

## 5. Optional: npm/pnpm script

You can add a script that documents or runs E2E (with the app assumed already running):

In `package.json`:

```json
"scripts": {
  "e2e": "echo 'Start dev server (pnpm dev) in another terminal, then run: python e2e/weather_app_test.py' && python e2e/weather_app_test.py"
}
```

Or use a Makefile target that starts the dev server in the background, runs the Python test, then stops the server.
