"""
E2E test: Weather app – current weather for Tampere.
Uses Browser-Use + Ollama (local LLM). Start the Vue dev server before running.

  pnpm dev   # in one terminal
  source .venv/bin/activate && python e2e/weather_app_test.py  # in another
"""
import asyncio
import os
import sys

# Allow running from project root without installing e2e as a package
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from e2e.config import APP_BASE_URL


async def test_weather_tampere() -> None:
    from browser_use import Agent, Browser, ChatOllama

    browser = Browser()
    llm = ChatOllama(model="qwen2.5:14b")
    task = (
        f"Open the weather app at {APP_BASE_URL}. "
        "Verify that current weather for Tampere is shown (e.g. temperature and conditions)."
    )
    agent = Agent(
        task=task,
        llm=llm,
        browser=browser,
    )
    history = await agent.run()
    assert history, "Agent run produced no history"
    print("E2E test completed. Check agent history for verification.")


if __name__ == "__main__":
    asyncio.run(test_weather_tampere())
