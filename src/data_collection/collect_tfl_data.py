#!/usr/bin/env python3
"""
TfL Data Collection Script
Collects real-time traffic and transit data from Transport for London API
"""

import os
import sys
import time
import json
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
TFL_APP_ID = os.getenv("TFL_APP_ID") or config["api_keys"]["tfl_app_id"]
TFL_APP_KEY = os.getenv("TFL_APP_KEY") or config["api_keys"]["tfl_app_key"]

# Validate API keys
if "YOUR_" in TFL_APP_ID or "YOUR_" in TFL_APP_KEY:
    print("❌ ERROR: Please configure TfL API keys in config.yaml or .env file")
    print("   Get keys from: https://api-portal.tfl.gov.uk/signup")
    sys.exit(1)

# Configuration
BASE_URL = "https://api.tfl.gov.uk"
DATA_DIR = project_root / "data" / "raw" / "tfl_traffic"
DATA_DIR.mkdir(parents=True, exist_ok=True)

COLLECTION_INTERVAL = config["data_collection"]["collection_interval_minutes"] * 60


class TfLDataCollector:
    """Collects data from TfL Unified API"""

    def __init__(self):
        self.session = requests.Session()
        self.auth_params = {
            "app_id": TFL_APP_ID,
            "app_key": TFL_APP_KEY
        }

    def collect_road_disruptions(self):
        """Collect road disruption data"""
        try:
            url = f"{BASE_URL}/Road/all/Disruption"
            response = self.session.get(url, params=self.auth_params, timeout=30)
            response.raise_for_status()

            data = response.json()
            timestamp = datetime.now().isoformat()

            records = []
            for disruption in data:

                coords = disruption.get("geometry", {}).get("coordinates", [None, None])

                lat = coords[1] if len(coords) > 1 else None
                lon = coords[0] if len(coords) > 0 else None

                record = {
                    "timestamp": timestamp,
                    "road_id": disruption.get("id", ""),
                    "road_name": disruption.get("location", ""),
                    "severity": disruption.get("severity", ""),
                    "category": disruption.get("category", ""),
                    "comments": disruption.get("comments", ""),
                    "lat": lat,
                    "lon": lon
                }

                records.append(record)

            print(f"✓ Collected {len(records)} road disruptions")
            return records

        except Exception as e:
            print(f"❌ Error collecting road disruptions: {e}")
            return []

    def collect_line_status(self):
        """Collect tube/bus line status"""
        try:
            url = f"{BASE_URL}/Line/Mode/tube,bus,dlr,overground,tram/Status"
            response = self.session.get(url, params=self.auth_params, timeout=30)
            response.raise_for_status()

            data = response.json()
            timestamp = datetime.now().isoformat()

            records = []
            for line in data:
                line_statuses = line.get("lineStatuses", [])
                for status in line_statuses:
                    record = {
                        "timestamp": timestamp,
                        "line_id": line.get("id", ""),
                        "line_name": line.get("name", ""),
                        "mode": line.get("modeName", ""),
                        "status": status.get("statusSeverityDescription", ""),
                        "status_code": status.get("statusSeverity", 0),
                        "reason": status.get("reason", ""),
                    }
                    records.append(record)

            print(f"✓ Collected {len(records)} line status records")
            return records

        except Exception as e:
            print(f"❌ Error collecting line status: {e}")
            return []

    def collect_journey_times(self):
        """Collect journey time data for major corridors"""
        try:
            # Major London roads
            road_ids = ["a40", "a4", "a406", "a205", "a2"]
            all_records = []

            for road_id in road_ids:
                try:
                    url = f"{BASE_URL}/Road/{road_id}"
                    response = self.session.get(url, params=self.auth_params, timeout=30)
                    response.raise_for_status()

                    data = response.json()
                    timestamp = datetime.now().isoformat()

                    if isinstance(data, list) and len(data) > 0:
                        road_data = data[0]
                        record = {
                            "timestamp": timestamp,
                            "road_id": road_data.get("id", road_id),
                            "display_name": road_data.get("displayName", ""),
                            "status_severity": road_data.get("statusSeverity", ""),
                            "status_description": road_data.get("statusSeverityDescription", ""),
                        }
                        all_records.append(record)

                except Exception as e:
                    print(f"  Warning: Could not fetch {road_id}: {e}")
                    continue

            print(f"✓ Collected {len(all_records)} journey time records")
            return all_records

        except Exception as e:
            print(f"❌ Error collecting journey times: {e}")
            return []

    def save_data(self, records, data_type):
        """Save collected data to CSV file"""
        if not records:
            return

        df = pd.DataFrame(records)

        # Create filename with date
        date_str = datetime.now().strftime("%Y%m%d")
        filename = DATA_DIR / f"{data_type}_{date_str}.csv"

        # Append to existing file or create new
        if filename.exists():
            df.to_csv(filename, mode='a', header=False, index=False)
        else:
            df.to_csv(filename, index=False)

        print(f"  Saved to {filename}")


def main():
    """Main collection loop"""
    print("=" * 60)
    print("TfL Data Collector Started")
    print("=" * 60)
    print(f"Data directory: {DATA_DIR}")
    print(f"Collection interval: {COLLECTION_INTERVAL/60} minutes")
    print(f"Press Ctrl+C to stop\n")

    collector = TfLDataCollector()

    try:
        iteration = 0
        while True:
            iteration += 1
            print(f"\n[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Iteration {iteration}")
            print("-" * 60)

            # Collect road disruptions
            disruptions = collector.collect_road_disruptions()
            collector.save_data(disruptions, "road_disruptions")

            # Collect line status
            line_status = collector.collect_line_status()
            collector.save_data(line_status, "line_status")

            # Collect journey times
            journey_times = collector.collect_journey_times()
            collector.save_data(journey_times, "journey_times")

            print(f"\nSleeping for {COLLECTION_INTERVAL/60} minutes...")
            time.sleep(COLLECTION_INTERVAL)

    except KeyboardInterrupt:
        print("\n\n✓ Data collection stopped by user")
        print(f"✓ Total iterations: {iteration}")
        print(f"✓ Data saved to: {DATA_DIR}")


if __name__ == "__main__":
    main()
