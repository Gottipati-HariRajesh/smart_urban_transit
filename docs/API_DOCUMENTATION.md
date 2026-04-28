# API Documentation

## Base URL
`http://localhost:8000`

## Endpoints

### 1. Root Endpoint
**GET /** 

Returns API information and available endpoints.

**Response:**
```json
{
  "message": "Smart Urban Transit API",
  "status": "running",
  "endpoints": ["/predict", "/health", "/model-info"]
}
```

### 2. Health Check
**GET /health**

Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2026-03-10T12:00:00"
}
```

### 3. Model Information
**GET /model-info**

Get information about the loaded model.

**Response:**
```json
{
  "model_type": "XGBRegressor",
  "features": ["hour", "day_of_week", ...],
  "target": "delay_minutes"
}
```

### 4. Traffic Prediction
**POST /predict**

Predict traffic delay for a location.

**Request Body:**
```json
{
  "location": "A40",
  "hours_ahead": 3,
  "weather_temp": 15.0,
  "weather_humidity": 70,
  "weather_wind_speed": 5.0,
  "is_raining": false
}
```

**Response:**
```json
{
  "location": "A40",
  "hours_ahead": 3,
  "predicted_delay_minutes": 18.5,
  "confidence_level": "medium",
  "timestamp": "2026-03-10T12:00:00",
  "weather_conditions": {
    "temperature": 15.0,
    "humidity": 70,
    "wind_speed": 5.0,
    "is_raining": false
  }
}
```

## Example Usage

### Python Requests
```python
import requests

response = requests.post(
    "http://localhost:8000/predict",
    json={
        "location": "A40",
        "hours_ahead": 3,
        "weather_temp": 15.0,
        "weather_humidity": 70,
        "weather_wind_speed": 5.0,
        "is_raining": False
    }
)

data = response.json()
print(f"Predicted delay: {data['predicted_delay_minutes']} minutes")
```

### cURL
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "Content-Type: application/json" \
  -d '{"location": "A40", "hours_ahead": 3}'
```

### JavaScript Fetch
```javascript
fetch('http://localhost:8000/predict', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    location: 'A40',
    hours_ahead: 3,
    weather_temp: 15.0
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

## Error Codes

- **200**: Success
- **422**: Validation Error (invalid input)
- **503**: Service Unavailable (model not loaded)

## Interactive Documentation

Visit `http://localhost:8000/docs` for interactive Swagger UI documentation.
