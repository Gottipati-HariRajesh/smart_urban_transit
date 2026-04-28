#!/usr/bin/env python3
"""
DfT Traffic Dataset Analysis and Preparation Script

This script:
1. Loads the Department for Transport (DfT) traffic dataset
2. Filters London traffic data
3. Creates proper timestamp
4. Generates traffic analysis plots
5. Converts dataset into ML-ready format for the Smart Urban Transit project
"""

import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# Project root
project_root = Path(__file__).parent

# Dataset path
file_path = project_root / "data" / "raw" / "dft_traffic_counts" / "dft_traffic_counts_raw_counts.csv"

print("="*60)
print("Loading DfT Traffic Dataset")
print("="*60)

# Load dataset
df = pd.read_csv(file_path, low_memory=False)

print("Dataset shape:", df.shape)
print("\nColumns:")
print(df.columns)

print("\nSample rows:")
print(df.head())


# ----------------------------------------------------
# STEP 1: Create Timestamp
# ----------------------------------------------------

print("\nCreating timestamp column...")

# Convert date + hour into full timestamp
df["timestamp"] = pd.to_datetime(df["count_date"]) + pd.to_timedelta(df["hour"], unit="h")

print("Timestamp created successfully")
print(df[["count_date","hour","timestamp"]].head())

# ----------------------------------------------------
# STEP 2: Filter London Data
# ----------------------------------------------------

print("\nFiltering London traffic data...")

london_df = df[df["region_name"] == "London"].copy()

print("London dataset size:", london_df.shape)


# ----------------------------------------------------
# STEP 3: Traffic Trend Analysis
# ----------------------------------------------------

print("\nGenerating traffic trend graphs...")

# Average traffic per year (all UK)
traffic_year = df.groupby("year")["all_motor_vehicles"].mean()

plt.figure()
traffic_year.plot(kind="line", marker="o")
plt.title("Average Traffic Volume by Year (UK)")
plt.xlabel("Year")
plt.ylabel("Average Vehicles")
plt.grid(True)

plt.savefig(project_root / "traffic_volume_year.png")
plt.show()


# London traffic trend
traffic_year_london = london_df.groupby("year")["all_motor_vehicles"].mean()

plt.figure()
traffic_year_london.plot(kind="line", marker="o")
plt.title("Average Traffic Volume in London by Year")
plt.xlabel("Year")
plt.ylabel("Average Vehicles")
plt.grid(True)

plt.savefig(project_root / "london_traffic_volume_year.png")
plt.show()


# ----------------------------------------------------
# STEP 4: Prepare Dataset for ML Training
# ----------------------------------------------------

print("\nPreparing dataset for ML training...")

ml_df = london_df[[
    "timestamp",
    "road_name",
    "latitude",
    "longitude",
    "all_motor_vehicles"
]].copy()

# Rename columns to match project pipeline
ml_df = ml_df.rename(columns={
    "road_name": "road_id",
    "all_motor_vehicles": "delay_minutes"
})

# Sort by time
ml_df = ml_df.sort_values("timestamp")

print("Processed dataset shape:", ml_df.shape)


# ----------------------------------------------------
# STEP 5: Save Processed Dataset
# ----------------------------------------------------

processed_path = project_root / "data" / "processed" / "dft_london_traffic.csv"

ml_df.to_csv(processed_path, index=False)

print("\nSaved processed ML dataset to:")
print(processed_path)


# ----------------------------------------------------
# STEP 6: Hourly Traffic Pattern
# ----------------------------------------------------

print("\nGenerating hourly traffic pattern graph...")

hourly_pattern = london_df.groupby("hour")["all_motor_vehicles"].mean()

plt.figure()
hourly_pattern.plot(kind="line", marker="o")
plt.title("Average Traffic Volume by Hour (London)")
plt.xlabel("Hour of Day")
plt.ylabel("Average Vehicles")
plt.grid(True)

plt.savefig(project_root / "london_hourly_traffic.png")
plt.show()


# ----------------------------------------------------
# STEP 7: Road Category Traffic Analysis
# ----------------------------------------------------

print("\nGenerating road category analysis...")

road_category = london_df.groupby("road_category")["all_motor_vehicles"].mean()

plt.figure()
road_category.plot(kind="bar")
plt.title("Traffic Volume by Road Category")
plt.xlabel("Road Category")
plt.ylabel("Average Vehicles")
plt.grid(True)

plt.savefig(project_root / "traffic_by_road_category.png")
plt.show()


print("\n" + "="*60)
print("DfT Traffic Analysis Complete")
print("="*60)

print("\nGenerated files:")
print("traffic_volume_year.png")
print("london_traffic_volume_year.png")
print("london_hourly_traffic.png")
print("traffic_by_road_category.png")

print("\nML dataset created:")
print("data/processed/dft_london_traffic.csv")