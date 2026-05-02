#!/usr/bin/env python3
# FastAPI Application - Main Entry Point

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import joblib
import pandas as pd
import numpy as np
from datetime import datetime
from pathlib import Path
import sys

project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

app = FastAPI(
    title="Smart Urban Transit API",
    description="Traffic and transit delay prediction for London",
    version="1.0.0"
)

# CORS middleware - allows React frontend to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────────────────────────────
# Load model
# ──────────────────────────────────────────────
models_dir = project_root / "models"
try:
    model = joblib.load(models_dir / "xgboost_model.pkl")
    print("✓ XGBoost model loaded")
except Exception:
    try:
        model = joblib.load(models_dir / "random_forest_model.pkl")
        print("✓ Random Forest model loaded")
    except Exception:
        print("⚠ No trained model found — prediction endpoint will return 503")
        model = None

# ──────────────────────────────────────────────
# Data directories
# ──────────────────────────────────────────────
RAW_TFL_DIR = project_root / "data" / "raw" / "tfl_traffic"
PROCESSED_DIR = project_root / "data" / "processed"


# ──────────────────────────────────────────────
# Pydantic models
# ──────────────────────────────────────────────
class PredictionRequest(BaseModel):
    location: str = "A40"
    hours_ahead: int = 1
    weather_temp: Optional[float] = 15.0
    weather_humidity: Optional[int] = 70
    weather_wind_speed: Optional[float] = 5.0
    is_raining: Optional[bool] = False


class PredictionResponse(BaseModel):
    location: str
    hours_ahead: int
    predicted_delay_minutes: float
    confidence_level: str
    timestamp: str
    weather_conditions: dict


# ──────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────
SEVERITY_TO_DELAY = {
    "Serious": 35,
    "Severe": 30,
    "Moderate": 18,
    "Minor": 8,
    "Good": 3,
    "No Issues": 2,
    "": 5,
}

def severity_to_delay(severity: str) -> float:
    """Convert TfL severity string to approximate delay minutes."""
    for key, val in SEVERITY_TO_DELAY.items():
        if key.lower() in severity.lower():
            return float(val)
    return 10.0


def load_raw_tfl_csv(pattern: str) -> pd.DataFrame:
    """Load all CSV files matching pattern from the raw TfL directory."""
    files = sorted(RAW_TFL_DIR.glob(f"{pattern}_*.csv"))
    if not files:
        return pd.DataFrame()
    dfs = []
    for f in files:
        try:
            dfs.append(pd.read_csv(f))
        except Exception:
            continue
    return pd.concat(dfs, ignore_index=True) if dfs else pd.DataFrame()


def load_processed_features() -> pd.DataFrame:
    """Load processed traffic_features.csv if it exists."""
    path = PROCESSED_DIR / "traffic_features.csv"
    if path.exists():
        return pd.read_csv(path, nrows=5000)
    return pd.DataFrame()


# ──────────────────────────────────────────────
# Routes
# ──────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "Smart Urban Transit API",
        "status": "running",
        "endpoints": ["/predict", "/health", "/model-info", "/historical"]
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "timestamp": datetime.now().isoformat()
    }


@app.get("/model-info")
def model_info():
    if model is None:
        raise HTTPException(status_code=503, detail="No model loaded")
    return {
        "model_type": type(model).__name__,
        "features": [
            "hour", "day_of_week", "is_weekend", "is_rush_hour",
            "temp", "humidity", "wind_speed", "is_raining"
        ],
        "target": "delay_minutes"
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not available")

    now = datetime.now()
    future_time = now.replace(hour=(now.hour + request.hours_ahead) % 24)

    features = {
        'hour': future_time.hour,
        'day_of_week': future_time.weekday(),
        'is_weekend': 1 if future_time.weekday() >= 5 else 0,
        'is_rush_hour': 1 if (7 <= future_time.hour <= 9) or (17 <= future_time.hour <= 19) else 0,
        'severity_encoded': 2,
        'temp': request.weather_temp,
        'humidity': request.weather_humidity,
        'wind_speed': request.weather_wind_speed,
        'is_raining': 1 if request.is_raining else 0,
        'delay_lag_1h': 15,
        'delay_lag_2h': 15,
        'delay_lag_3h': 15,
        'delay_rolling_mean_3h': 15,
        'delay_rolling_mean_6h': 15
    }

    X = pd.DataFrame([features])
    prediction = model.predict(X)[0]

    if prediction < 10:
        confidence = "high"
    elif prediction < 25:
        confidence = "medium"
    else:
        confidence = "low"

    return PredictionResponse(
        location=request.location,
        hours_ahead=request.hours_ahead,
        predicted_delay_minutes=round(float(prediction), 2),
        confidence_level=confidence,
        timestamp=datetime.now().isoformat(),
        weather_conditions={
            "temperature": request.weather_temp,
            "humidity": request.weather_humidity,
            "wind_speed": request.weather_wind_speed,
            "is_raining": request.is_raining
        }
    )


# ──────────────────────────────────────────────
# /historical  — real TfL data analytics
# ──────────────────────────────────────────────
@app.get("/historical")
def historical_data():
    """
    Returns analytics derived from collected TfL CSVs.
    Falls back gracefully if CSVs are not yet collected.
    """

    # ── 1. Try processed features CSV first (has hour, day_of_week, delay_minutes)
    df_proc = load_processed_features()
    has_processed = not df_proc.empty and "delay_minutes" in df_proc.columns

    # ── 2. Try raw road_disruptions CSV
    df_dis = load_raw_tfl_csv("road_disruptions")
    has_disruptions = not df_dis.empty and "severity" in df_dis.columns

    # ── 3. Try raw line_status CSV
    df_line = load_raw_tfl_csv("line_status")
    has_line = not df_line.empty and "status" in df_line.columns

    # ── 4. Try raw journey_times CSV
    df_jt = load_raw_tfl_csv("journey_times")
    has_jt = not df_jt.empty and "status_description" in df_jt.columns

    result = {
        "data_source": "none",
        "hourly": [],
        "daily": [],
        "weekly": [],
        "line_status": [],
        "disruptions_summary": [],
        "road_status": [],
    }

    # ── Build hourly pattern ──────────────────────────────────────────────────
    if has_processed:
        result["data_source"] = "processed_features"
        df_proc["hour"] = df_proc["hour"].astype(int)
        hourly = (
            df_proc.groupby("hour")["delay_minutes"]
            .mean()
            .reset_index()
            .rename(columns={"delay_minutes": "delay"})
        )
        hourly["label"] = hourly["hour"].apply(lambda h: f"{h:02d}:00")
        result["hourly"] = hourly.to_dict(orient="records")

        # daily
        if "day_of_week" in df_proc.columns:
            day_map = {0: "Mon", 1: "Tue", 2: "Wed", 3: "Thu", 4: "Fri", 5: "Sat", 6: "Sun"}
            df_proc["day_of_week"] = df_proc["day_of_week"].astype(int)
            daily = (
                df_proc.groupby("day_of_week")["delay_minutes"]
                .mean()
                .reset_index()
                .rename(columns={"delay_minutes": "delay"})
            )
            daily["day"] = daily["day_of_week"].map(day_map)
            result["daily"] = daily[["day", "delay"]].to_dict(orient="records")

        # weekly trend (last 28 days if timestamp column present)
        if "timestamp" in df_proc.columns:
            df_proc["timestamp"] = pd.to_datetime(df_proc["timestamp"], errors="coerce")
            df_proc = df_proc.dropna(subset=["timestamp"])
            weekly = (
                df_proc.set_index("timestamp")
                .resample("D")["delay_minutes"]
                .mean()
                .dropna()
                .tail(28)
                .reset_index()
                .rename(columns={"delay_minutes": "delay", "timestamp": "date"})
            )
            weekly["date"] = weekly["date"].dt.strftime("%-d %b")
            result["weekly"] = weekly.to_dict(orient="records")

    elif has_disruptions:
        # Build from raw disruptions — convert severity → delay proxy
        result["data_source"] = "raw_tfl_disruptions"

        df_dis["timestamp"] = pd.to_datetime(df_dis["timestamp"], errors="coerce")
        df_dis = df_dis.dropna(subset=["timestamp"])
        df_dis["delay"] = df_dis["severity"].fillna("").apply(severity_to_delay)
        df_dis["hour"] = df_dis["timestamp"].dt.hour
        df_dis["day_of_week"] = df_dis["timestamp"].dt.dayofweek

        hourly = (
            df_dis.groupby("hour")["delay"]
            .mean()
            .reindex(range(24), fill_value=None)
            .reset_index()
        )
        hourly["label"] = hourly["hour"].apply(lambda h: f"{h:02d}:00")
        result["hourly"] = hourly.fillna(0).to_dict(orient="records")

        day_map = {0: "Mon", 1: "Tue", 2: "Wed", 3: "Thu", 4: "Fri", 5: "Sat", 6: "Sun"}
        daily = (
            df_dis.groupby("day_of_week")["delay"]
            .mean()
            .reset_index()
            .rename(columns={"delay_minutes": "delay"})
        )
        daily["day"] = daily["day_of_week"].map(day_map)
        result["daily"] = daily[["day", "delay"]].to_dict(orient="records")

        # weekly
        weekly = (
            df_dis.set_index("timestamp")
            .resample("D")["delay"]
            .mean()
            .dropna()
            .tail(28)
            .reset_index()
            .rename(columns={"timestamp": "date"})
        )
        weekly["date"] = weekly["date"].dt.strftime("%-d %b")
        result["weekly"] = weekly.to_dict(orient="records")

        # disruptions summary
        summary = (
            df_dis.groupby("severity")
            .size()
            .reset_index(name="count")
            .sort_values("count", ascending=False)
        )
        result["disruptions_summary"] = summary.to_dict(orient="records")

    # ── Line status ───────────────────────────────────────────────────────────
    if has_line:
        df_line["timestamp"] = pd.to_datetime(df_line["timestamp"], errors="coerce")
        # Most recent snapshot per line
        latest = (
            df_line.sort_values("timestamp")
            .groupby("line_id")
            .last()
            .reset_index()
        )
        result["line_status"] = latest[
            ["line_id", "line_name", "mode", "status", "status_code"]
        ].to_dict(orient="records")

    # ── Road / journey status ─────────────────────────────────────────────────
    if has_jt:
        df_jt["timestamp"] = pd.to_datetime(df_jt["timestamp"], errors="coerce")
        latest_jt = (
            df_jt.sort_values("timestamp")
            .groupby("road_id")
            .last()
            .reset_index()
        )
        result["road_status"] = latest_jt[
            ["road_id", "display_name", "status_severity", "status_description"]
        ].to_dict(orient="records")

    return result


@app.get("/historical/line-status")
def line_status_only():
    """Lightweight endpoint — just the latest line status."""
    df_line = load_raw_tfl_csv("line_status")
    if df_line.empty or "status" not in df_line.columns:
        return {"line_status": []}
    df_line["timestamp"] = pd.to_datetime(df_line["timestamp"], errors="coerce")
    latest = (
        df_line.sort_values("timestamp")
        .groupby("line_id")
        .last()
        .reset_index()
    )
    return {
        "line_status": latest[
            ["line_id", "line_name", "mode", "status", "status_code"]
        ].to_dict(orient="records")
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)