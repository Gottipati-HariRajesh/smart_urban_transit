#!/usr/bin/env python3
"""
Sample Data Generator
Generates realistic synthetic traffic and weather data for quick testing
Use this if you don't want to wait for real data collection
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from pathlib import Path
import sys

# Add project root to path
project_root = Path(__file__).parent.parent.parent
sys.path.insert(0, str(project_root))

# Data directories
TFL_DATA_DIR = project_root / "data" / "raw" / "tfl_traffic"
WEATHER_DATA_DIR = project_root / "data" / "raw" / "weather"

TFL_DATA_DIR.mkdir(parents=True, exist_ok=True)
WEATHER_DATA_DIR.mkdir(parents=True, exist_ok=True)


def generate_traffic_data(days=30):
    """Generate synthetic traffic data"""
    print(f"Generating {days} days of traffic data...")

    # Generate timestamps
    start_date = datetime.now() - timedelta(days=days)
    timestamps = pd.date_range(start=start_date, end=datetime.now(), freq='15min')

    records = []

    for ts in timestamps:
        hour = ts.hour
        day_of_week = ts.weekday()

        # Base traffic patterns
        if day_of_week < 5:  # Weekday
            if 7 <= hour <= 9 or 17 <= hour <= 19:  # Rush hour
                base_delay = np.random.uniform(20, 45)
                severity = np.random.choice(["Moderate", "Serious", "Severe"], p=[0.5, 0.3, 0.2])
            elif 10 <= hour <= 16:  # Mid-day
                base_delay = np.random.uniform(10, 25)
                severity = np.random.choice(["Minor", "Moderate"], p=[0.7, 0.3])
            else:  # Off-peak
                base_delay = np.random.uniform(5, 15)
                severity = "Minor"
        else:  # Weekend
            base_delay = np.random.uniform(5, 20)
            severity = np.random.choice(["Minor", "Moderate"], p=[0.8, 0.2])

        # Add some randomness
        delay = base_delay + np.random.normal(0, 5)
        delay = max(0, delay)  # No negative delays

        record = {
            "timestamp": ts.isoformat(),
            "road_id": np.random.choice(["a40", "a4", "a406", "a205", "a2"]),
            "road_name": np.random.choice(["A40", "A4", "A406", "A205", "A2"]),
            "severity": severity,
            "delay_minutes": round(delay, 2),
            "category": np.random.choice(["Roadworks", "Congestion", "Accident", "Event"], 
                                         p=[0.4, 0.4, 0.15, 0.05]),
            "corridor": np.random.choice(["North Circular", "South Circular", "Central", 
                                         "East", "West"]),
        }
        records.append(record)

    df = pd.DataFrame(records)

    # Save to CSV
    date_str = datetime.now().strftime("%Y%m%d")
    filename = TFL_DATA_DIR / f"road_disruptions_{date_str}.csv"
    df.to_csv(filename, index=False)

    print(f"✓ Generated {len(records)} traffic records")
    print(f"  Saved to: {filename}")

    return df


def generate_weather_data(days=30):
    """Generate synthetic weather data"""
    print(f"\nGenerating {days} days of weather data...")

    # Generate timestamps
    start_date = datetime.now() - timedelta(days=days)
    timestamps = pd.date_range(start=start_date, end=datetime.now(), freq='15min')

    records = []

    for ts in timestamps:
        hour = ts.hour
        month = ts.month

        # Seasonal temperature patterns (London)
        if month in [12, 1, 2]:  # Winter
            base_temp = np.random.uniform(2, 8)
        elif month in [3, 4, 5]:  # Spring
            base_temp = np.random.uniform(10, 16)
        elif month in [6, 7, 8]:  # Summer
            base_temp = np.random.uniform(18, 25)
        else:  # Autumn
            base_temp = np.random.uniform(12, 17)

        # Daily temperature variation
        if 6 <= hour <= 18:
            temp_variation = np.random.uniform(0, 3)
        else:
            temp_variation = np.random.uniform(-3, 0)

        temp = base_temp + temp_variation

        # Weather conditions
        rain_prob = 0.3  # London has lots of rain!
        is_raining = np.random.random() < rain_prob

        if is_raining:
            rain_1h = np.random.uniform(0.5, 5.0)
            weather_main = "Rain"
            weather_description = np.random.choice(["light rain", "moderate rain", "heavy rain"],
                                                   p=[0.6, 0.3, 0.1])
        else:
            rain_1h = 0
            weather_main = np.random.choice(["Clear", "Clouds"], p=[0.4, 0.6])
            weather_description = np.random.choice(["clear sky", "few clouds", "scattered clouds",
                                                   "broken clouds", "overcast clouds"],
                                                   p=[0.2, 0.2, 0.2, 0.2, 0.2])

        record = {
            "timestamp": ts.isoformat(),
            "temp": round(temp, 1),
            "feels_like": round(temp - np.random.uniform(0, 3), 1),
            "humidity": int(np.random.uniform(60, 90)),
            "wind_speed": round(np.random.uniform(2, 12), 1),
            "clouds": int(np.random.uniform(0, 100)),
            "weather_main": weather_main,
            "weather_description": weather_description,
            "rain_1h": round(rain_1h, 2),
            "visibility": int(np.random.uniform(5000, 10000)),
        }
        records.append(record)

    df = pd.DataFrame(records)

    # Save to CSV
    date_str = datetime.now().strftime("%Y%m%d")
    filename = WEATHER_DATA_DIR / f"weather_{date_str}.csv"
    df.to_csv(filename, index=False)

    print(f"✓ Generated {len(records)} weather records")
    print(f"  Saved to: {filename}")

    return df


def main():
    """Generate sample data"""
    print("=" * 60)
    print("Sample Data Generator")
    print("=" * 60)
    print("This creates realistic synthetic data for quick testing")
    print("For production, use real data from TfL and OpenWeatherMap APIs")
    print("=" * 60)

    # Generate 30 days of data
    traffic_df = generate_traffic_data(days=30)
    weather_df = generate_weather_data(days=30)

    print("\n" + "=" * 60)
    print("Sample Data Generation Complete!")
    print("=" * 60)
    print(f"Traffic records: {len(traffic_df)}")
    print(f"Weather records: {len(weather_df)}")
    print(f"\nNext steps:")
    print("  1. Run: python src/preprocessing/preprocess_data.py")
    print("  2. Run: python src/models/train_all_models.py")
    print("=" * 60)


if __name__ == "__main__":
    main()
