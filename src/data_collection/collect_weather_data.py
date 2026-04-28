#!/usr/bin/env python3
"""
Weather Data Collection Script
Collects weather data from OpenWeatherMap API for London area
"""

import os
import sys
import time
import requests
import pandas as pd
from datetime import datetime
from pathlib import Path
import yaml
from dotenv import load_dotenv

# Add project root to path
project_root = Path(__file__).parent.parent.parent
sys.path.insert(0, str(project_root))

# Load environment variables
load_dotenv()

# Load configuration
with open(project_root / "config.yaml", "r") as f:
    config = yaml.safe_load(f)

# Get API credentials
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY") or config["api_keys"]["openweathermap_key"]

# Validate API key
if "YOUR_" in OPENWEATHER_API_KEY:
    print("❌ ERROR: Please configure OpenWeatherMap API key in config.yaml or .env file")
    print("   Get key from: https://home.openweathermap.org/api_keys")
    sys.exit(1)

# Configuration
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"
DATA_DIR = project_root / "data" / "raw" / "weather"
DATA_DIR.mkdir(parents=True, exist_ok=True)

# London coordinates
LONDON_LAT = 51.5074
LONDON_LON = -0.1278


class WeatherDataCollector:
    """Collects weather data from OpenWeatherMap API"""

    def __init__(self):
        self.session = requests.Session()

    def collect_weather(self):
        """Collect current weather data for London"""
        try:
            params = {
                "lat": LONDON_LAT,
                "lon": LONDON_LON,
                "appid": OPENWEATHER_API_KEY,
                "units": "metric"  # Celsius, m/s
            }

            response = self.session.get(BASE_URL, params=params, timeout=30)
            response.raise_for_status()

            data = response.json()
            timestamp = datetime.now().isoformat()

            record = {
                "timestamp": timestamp,
                "temp": data["main"]["temp"],
                "feels_like": data["main"]["feels_like"],
                "temp_min": data["main"]["temp_min"],
                "temp_max": data["main"]["temp_max"],
                "pressure": data["main"]["pressure"],
                "humidity": data["main"]["humidity"],
                "visibility": data.get("visibility", None),
                "wind_speed": data["wind"]["speed"],
                "wind_deg": data["wind"].get("deg", None),
                "wind_gust": data["wind"].get("gust", None),
                "clouds": data["clouds"]["all"],
                "weather_main": data["weather"][0]["main"],
                "weather_description": data["weather"][0]["description"],
                "rain_1h": data.get("rain", {}).get("1h", 0),
                "rain_3h": data.get("rain", {}).get("3h", 0),
                "snow_1h": data.get("snow", {}).get("1h", 0),
                "snow_3h": data.get("snow", {}).get("3h", 0),
            }

            print(f"✓ Weather: {record['temp']}°C, {record['weather_description']}, "
                  f"Humidity: {record['humidity']}%, Wind: {record['wind_speed']} m/s")

            return record

        except Exception as e:
            print(f"❌ Error collecting weather: {e}")
            return None

    def save_data(self, record):
        """Save weather data to CSV file"""
        if not record:
            return

        df = pd.DataFrame([record])

        # Create filename with date
        date_str = datetime.now().strftime("%Y%m%d")
        filename = DATA_DIR / f"weather_{date_str}.csv"

        # Append to existing file or create new
        if filename.exists():
            df.to_csv(filename, mode='a', header=False, index=False)
        else:
            df.to_csv(filename, index=False)

        print(f"  Saved to {filename}")


def main():
    """Main collection loop"""
    print("=" * 60)
    print("Weather Data Collector Started")
    print("=" * 60)
    print(f"Location: London ({LONDON_LAT}, {LONDON_LON})")
    print(f"Data directory: {DATA_DIR}")
    print(f"Press Ctrl+C to stop\n")

    collector = WeatherDataCollector()

    # Note: This is typically run alongside collect_tfl_data.py
    # Can be integrated into the main collection script
    print("Note: This script collects weather data.")
    print("It's designed to run alongside collect_tfl_data.py")
    print("\nCollecting one sample...")

    try:
        record = collector.collect_weather()
        collector.save_data(record)
        print("\n✓ Sample weather data collected successfully")
        print("\nTo run continuous collection, integrate with collect_tfl_data.py")

    except KeyboardInterrupt:
        print("\n\n✓ Collection stopped by user")


if __name__ == "__main__":
    main()
