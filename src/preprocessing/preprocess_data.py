#!/usr/bin/env python3
"""
Data Preprocessing Script
Cleans and prepares traffic and weather data for model training
"""

import pandas as pd
import numpy as np
from datetime import datetime
from pathlib import Path
import sys
import yaml

# Add project root to path
project_root = Path(__file__).parent.parent.parent
sys.path.insert(0, str(project_root))

# Load configuration
with open(project_root / "config.yaml", "r") as f:
    config = yaml.safe_load(f)

# Directories
RAW_DATA_DIR = project_root / "data" / "raw"
PROCESSED_DATA_DIR = project_root / "data" / "processed"
PROCESSED_DATA_DIR.mkdir(parents=True, exist_ok=True)


class DataPreprocessor:
    """Preprocesses traffic and weather data"""

    def __init__(self):
        self.traffic_df = None
        self.weather_df = None
        self.merged_df = None

    def load_traffic_data(self):
        """Load all traffic CSV files"""
        print("Loading traffic data...")

        traffic_dir = RAW_DATA_DIR / "tfl_traffic"
        traffic_files = list(traffic_dir.glob("road_disruptions_*.csv"))

        if not traffic_files:
            print("❌ No traffic data found!")
            print(f"   Expected location: {traffic_dir}")
            print("   Run collect_tfl_data.py or generate_sample_data.py first")
            sys.exit(1)

        dfs = []
        for file in traffic_files:
            df = pd.read_csv(file, on_bad_lines='skip')
            dfs.append(df)

        self.traffic_df = pd.concat(dfs, ignore_index=True)
        self.traffic_df['timestamp'] = pd.to_datetime(self.traffic_df['timestamp'])

        print(f"✓ Loaded {len(self.traffic_df)} traffic records")
        print(f"  Date range: {self.traffic_df['timestamp'].min()} to {self.traffic_df['timestamp'].max()}")

    def load_weather_data(self):
        """Load all weather CSV files"""
        print("\nLoading weather data...")

        weather_dir = RAW_DATA_DIR / "weather"
        weather_files = list(weather_dir.glob("weather_*.csv"))

        if not weather_files:
            print("❌ No weather data found!")
            print(f"   Expected location: {weather_dir}")
            print("   Run collect_weather_data.py or generate_sample_data.py first")
            sys.exit(1)

        dfs = []
        for file in weather_files:
            df = pd.read_csv(file, on_bad_lines='skip')
            dfs.append(df)

        self.weather_df = pd.concat(dfs, ignore_index=True)
        self.weather_df['timestamp'] = pd.to_datetime(self.weather_df['timestamp'])

        print(f"✓ Loaded {len(self.weather_df)} weather records")
        print(f"  Date range: {self.weather_df['timestamp'].min()} to {self.weather_df['timestamp'].max()}")

    def clean_data(self):
        """Clean and handle missing values"""
        print("\nCleaning data...")

        # Remove duplicates
        traffic_before = len(self.traffic_df)
        self.traffic_df = self.traffic_df.drop_duplicates(subset=['timestamp', 'road_id'])
        print(f"✓ Removed {traffic_before - len(self.traffic_df)} duplicate traffic records")

        weather_before = len(self.weather_df)
        self.weather_df = self.weather_df.drop_duplicates(subset=['timestamp'])
        print(f"✓ Removed {weather_before - len(self.weather_df)} duplicate weather records")

        # Handle missing values in traffic data
        if 'delay_minutes' in self.traffic_df.columns:
            self.traffic_df['delay_minutes'].fillna(0, inplace=True)
        else:
            # Create synthetic delay based on severity
            severity_map = {"Minor": 5, "Moderate": 15, "Serious": 30, "Severe": 45}
            self.traffic_df['delay_minutes'] = self.traffic_df['severity'].map(
                lambda x: severity_map.get(x, 10) + np.random.normal(0, 3)
            )

        # Fill missing weather values
        numeric_columns = self.weather_df.select_dtypes(include=[np.number]).columns
        self.weather_df[numeric_columns] = self.weather_df[numeric_columns].fillna(
            self.weather_df[numeric_columns].median()
        )

        print("✓ Handled missing values")

    def merge_datasets(self):
        """Merge traffic and weather data by timestamp"""
        print("\nMerging datasets...")

        # Round timestamps to nearest 15 minutes for alignment
        self.traffic_df['timestamp_rounded'] = self.traffic_df['timestamp'].dt.round('15min')
        self.weather_df['timestamp_rounded'] = self.weather_df['timestamp'].dt.round('15min')

        # Merge on rounded timestamp
        self.merged_df = pd.merge(
            self.traffic_df,
            self.weather_df,
            on='timestamp_rounded',
            suffixes=('', '_weather'),
            how='left'
        )

        # Use original traffic timestamp
        self.merged_df['timestamp'] = self.merged_df['timestamp']
        self.merged_df.drop('timestamp_rounded', axis=1, inplace=True)

        # Forward fill weather data for unmatched timestamps
        weather_columns = [col for col in self.merged_df.columns if '_weather' in col or 
                          col in ['temp', 'humidity', 'wind_speed', 'rain_1h', 'weather_main']]
        self.merged_df[weather_columns] = self.merged_df[weather_columns].fillna(method='ffill')

        print(f"✓ Merged datasets: {len(self.merged_df)} records")

    def engineer_features(self):
        """Create time-based and lag features"""
        print("\nEngineering features...")

        df = self.merged_df.copy()

        # Time-based features
        df['hour'] = df['timestamp'].dt.hour
        df['day_of_week'] = df['timestamp'].dt.dayofweek
        df['month'] = df['timestamp'].dt.month
        df['is_weekend'] = (df['day_of_week'] >= 5).astype(int)
        df['is_rush_hour'] = df['hour'].apply(
            lambda x: 1 if (7 <= x <= 9) or (17 <= x <= 19) else 0
        )

        # Encode categorical variables
        df['severity_encoded'] = df['severity'].map({
            "Minor": 1, "Moderate": 2, "Serious": 3, "Severe": 4
        }).fillna(0)

        # Weather encoding
        df['is_raining'] = (df['rain_1h'] > 0).astype(int)

        # Sort by timestamp for lag features
        df = df.sort_values('timestamp')

        # Lag features (previous hour delays)
        for lag in [1, 2, 3, 6]:
            df[f'delay_lag_{lag}h'] = df.groupby('road_id')['delay_minutes'].shift(lag)

        # Rolling mean features
        for window in [3, 6, 12]:
            df[f'delay_rolling_mean_{window}h'] = df.groupby('road_id')['delay_minutes'].rolling(
                window=window, min_periods=1
            ).mean().reset_index(0, drop=True)

        # Fill NaN values created by lag/rolling
        lag_columns = [col for col in df.columns if 'lag' in col or 'rolling' in col]
        df[lag_columns] = df[lag_columns].fillna(method='bfill').fillna(0)

        self.merged_df = df

        print(f"✓ Created {len(df.columns)} features")
        print(f"  Time features: hour, day_of_week, is_weekend, is_rush_hour")
        print(f"  Lag features: 1h, 2h, 3h, 6h")
        print(f"  Rolling features: 3h, 6h, 12h means")

    def create_train_test_split(self):
        """Split data into train and test sets"""
        print("\nCreating train/test split...")

        # Sort by timestamp
        df = self.merged_df.sort_values('timestamp').reset_index(drop=True)

        # Use last 20% for testing (time-based split)
        test_size = config["models"]["test_size"]
        split_idx = int(len(df) * (1 - test_size))

        train_df = df.iloc[:split_idx]
        test_df = df.iloc[split_idx:]

        # Save processed data
        output_file = PROCESSED_DATA_DIR / "traffic_features.csv"
        df.to_csv(output_file, index=False)
        print(f"✓ Saved full dataset: {output_file}")

        train_file = PROCESSED_DATA_DIR / "train_data.csv"
        train_df.to_csv(train_file, index=False)
        print(f"✓ Saved training data: {train_file} ({len(train_df)} records)")

        test_file = PROCESSED_DATA_DIR / "test_data.csv"
        test_df.to_csv(test_file, index=False)
        print(f"✓ Saved test data: {test_file} ({len(test_df)} records)")

        print(f"\n  Training period: {train_df['timestamp'].min()} to {train_df['timestamp'].max()}")
        print(f"  Testing period: {test_df['timestamp'].min()} to {test_df['timestamp'].max()}")


def main():
    """Main preprocessing pipeline"""
    print("=" * 60)
    print("Data Preprocessing Pipeline")
    print("=" * 60)

    preprocessor = DataPreprocessor()

    # Load data
    preprocessor.load_traffic_data()
    preprocessor.load_weather_data()

    # Clean and prepare
    preprocessor.clean_data()
    preprocessor.merge_datasets()
    preprocessor.engineer_features()
    preprocessor.create_train_test_split()

    print("\n" + "=" * 60)
    print("Preprocessing Complete!")
    print("=" * 60)
    print("Next steps:")
    print("  1. Run: python src/models/train_all_models.py")
    print("  2. Or train individual models in src/models/")
    print("=" * 60)


if __name__ == "__main__":
    main()
