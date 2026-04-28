#!/usr/bin/env python3
# FastAPI Application - Main Entry Point

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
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

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
models_dir = project_root / "models"
try:
    model = joblib.load(models_dir / "xgboost_model.pkl")
    print("Model loaded successfully")
except:
    try:
        model = joblib.load(models_dir / "random_forest_model.pkl")
        print("Random Forest model loaded")
    except:
        print("No trained model found")
        model = None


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


@app.get("/")
def root():
    return {
        "message": "Smart Urban Transit API",
        "status": "running",
        "endpoints": ["/predict", "/health", "/model-info"]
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

    # Create feature vector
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


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
