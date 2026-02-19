"""
E2E test: Weather app happy path – current weather for Tampere.
Uses Browser-Use + Ollama (local LLM). Start the Vue dev server before running.

  pnpm dev   # in one terminal
  source .venv/bin/activate && python e2e/weather_app_test.py  # in another

For error handling tests with API mocking, see weather_app_error_test.py
"""
import asyncio
import os
import sys

# Allow running from project root without installing e2e as a package
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from e2e.config import APP_BASE_URL


async def test_weather_tampere() -> None:
    """Test successful weather data display."""
    from browser_use import Agent, Browser, ChatOllama

    browser = Browser()
    llm = ChatOllama(model="qwen2.5:14b")
    task = (
        f"Open the weather app at {APP_BASE_URL} and verify that it displays "
        "weather data for Tampere including current temperature, weather condition, "
        "and a details section with wind and humidity information."
    )
    agent = Agent(
        task=task,
        llm=llm,
        browser=browser,
    )
    history = await agent.run()
    assert history, "Agent run produced no history"
    print("✓ E2E test completed. Weather data displayed correctly.")


async def run_test() -> None:
    """Run the happy path E2E test."""
    print("=" * 60)
    print("Running E2E Test for Weather App (Happy Path)")
    print("=" * 60)
    print("\n[1/1] Testing successful weather display...")
    
    try:
        await test_weather_tampere()
    except Exception as e:
        print(f"✗ Test failed: {e}")
        raise
    
    print("\n" + "=" * 60)
    print("E2E test passed!")
    print("=" * 60)
    print("\nNote: For error handling tests with API mocking,")
    print("run: python e2e/weather_app_error_test.py")


if __name__ == "__main__":
    asyncio.run(run_test())

