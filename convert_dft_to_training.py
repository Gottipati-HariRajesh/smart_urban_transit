import pandas as pd
from pathlib import Path

project_root = Path(__file__).parent

print("Loading processed DfT dataset...")

df = pd.read_csv(project_root / "data/processed/dft_london_traffic.csv")

df["timestamp"] = pd.to_datetime(df["timestamp"])

# Add compatibility columns for ML pipeline
df["severity_encoded"] = 1
df["road_id"] = "london_road"

# Feature engineering
df["hour"] = df["timestamp"].dt.hour
df["day_of_week"] = df["timestamp"].dt.dayofweek
df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
df["is_rush_hour"] = df["hour"].apply(lambda x: 1 if (7 <= x <= 9 or 17 <= x <= 19) else 0)

# Fake weather placeholders (since historical weather not merged yet)
df["temp"] = 15
df["humidity"] = 70
df["wind_speed"] = 5
df["is_raining"] = 0

# Lag features
df = df.sort_values("timestamp")

df["delay_lag_1h"] = df["delay_minutes"].shift(1)
df["delay_lag_2h"] = df["delay_minutes"].shift(2)
df["delay_lag_3h"] = df["delay_minutes"].shift(3)

df["delay_rolling_mean_3h"] = df["delay_minutes"].rolling(3).mean()
df["delay_rolling_mean_6h"] = df["delay_minutes"].rolling(6).mean()

df = df.fillna(0)

# Train test split
split = int(len(df) * 0.8)

train_df = df[:split]
test_df = df[split:]

train_df.to_csv(project_root / "data/processed/train_data.csv", index=False)
test_df.to_csv(project_root / "data/processed/test_data.csv", index=False)

print("Training dataset created")
print("Train:", train_df.shape)
print("Test:", test_df.shape)