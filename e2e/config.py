"""E2E config: base URL for the Vue app (Vite default 5173)."""
import os

APP_BASE_URL = os.environ.get("APP_BASE_URL", "http://localhost:5173")
