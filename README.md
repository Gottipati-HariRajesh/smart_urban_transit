# Smart Urban Transit - London Traffic & Transit Delay Prediction System

**MSc Dissertation Project**  
**Student:** Hari Rajesh Gottipati (2870310)  
**Supervisor:** Dr. Mohamed Chahine Ghanem  
**Module:** CN7000  
**Year:** 2025/2026

## Project Overview

This project implements a machine learning system to predict short-term traffic congestion and public transit delays in London using open data sources. The system compares multiple forecasting approaches (ARIMA, Random Forest, XGBoost, and LSTM) and deploys the best model as a web service with an interactive dashboard.

### Key Features
- Real-time data collection from TfL Unified API
- Weather data integration from OpenWeatherMap
- Multiple ML model comparison (ARIMA, Random Forest, XGBoost, LSTM)
- FastAPI-based REST API deployment
- Interactive Streamlit dashboard
- Comprehensive evaluation metrics (RMSE, MAE, R²)

## Problem Statement

London faces severe traffic congestion, with drivers losing an average of 101 hours annually (INRIX 2024). This project builds a predictive system to:
- Forecast traffic congestion 1 hour to 1 day ahead
- Predict public transport delays
- Help commuters make informed travel decisions
- Support urban transport planning

## Data Sources

### Required APIs (Free Tier Available)

1. **Transport for London (TfL) Unified API**
   - URL: https://api.tfl.gov.uk/
   - Sign up: https://api-portal.tfl.gov.uk/signup
   - Data: Road disruptions, traffic flow, bus/tube delays

2. **OpenWeatherMap API**
   - URL: https://openweathermap.org/api
   - Sign up: https://home.openweathermap.org/users/sign_up
   - Data: Temperature, rainfall, wind speed, weather conditions

3. **UK Department for Transport - GB Road Traffic Counts**
   - URL: https://roadtraffic.dft.gov.uk/downloads
   - Download CSV files for historical data (no API key needed)

## Quick Start Guide

### Prerequisites
- Python 3.8 or higher
- pip package manager
- Git (optional)
- Minimum 8GB RAM recommended

### Step 1: Installation

```bash
# Clone or extract the project
cd smart_urban_transit

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 2: API Configuration

1. **Get TfL API Key:**
   - Visit: https://api-portal.tfl.gov.uk/signup
   - Register for a free account
   - Note your `app_id` and `app_key`

2. **Get OpenWeatherMap API Key:**
   - Visit: https://home.openweathermap.org/users/sign_up
   - Sign up for free account
   - Go to API Keys section
   - Copy your API key

3. **Configure API Keys:**
   - Open `config.yaml` in the project root
   - Add your API keys:

```yaml
api_keys:
  tfl_app_id: "YOUR_TFL_APP_ID_HERE"
  tfl_app_key: "YOUR_TFL_APP_KEY_HERE"
  openweathermap_key: "YOUR_OPENWEATHER_API_KEY_HERE"
```

   - **OR** use environment variables (more secure):

```bash
# On Windows (Command Prompt):
set TFL_APP_ID=your_app_id
set TFL_APP_KEY=your_app_key
set OPENWEATHER_API_KEY=your_api_key

# On Mac/Linux (Terminal):
export TFL_APP_ID=your_app_id
export TFL_APP_KEY=your_app_key
export OPENWEATHER_API_KEY=your_api_key
```

### Step 3: Download Historical Data (Optional but Recommended)

For better model training, download historical traffic data:

1. **Visit:** https://roadtraffic.dft.gov.uk/downloads
2. **Download:** 
   - "All traffic data by local authority" CSV files
   - Select years: 2022, 2023, 2024
   - Filter region: Greater London
3. **Extract and place files in:**
   ```
   data/raw/dft_traffic_counts/
   ```
4. **Files should be named:** 
   - `dft_rawcount_region_id_6_2022.csv`
   - `dft_rawcount_region_id_6_2023.csv`
   - `dft_rawcount_region_id_6_2024.csv`

**Note:** If you skip this step, the system will use only live TfL API data (last 7-30 days), which may limit model performance.

### Step 4: Data Collection

```bash
# Collect live traffic and weather data
python src/data_collection/collect_tfl_data.py

# This will run for ~7 days to gather sufficient data
# You can stop anytime with Ctrl+C and resume later
# Data is saved incrementally to data/raw/
```

**Quick Start Option:** For immediate testing, use the sample data generator:
```bash
python src/data_collection/generate_sample_data.py
```

### Step 5: Data Preprocessing

```bash
# Clean and prepare data for modeling
python src/preprocessing/preprocess_data.py

# This creates:
# - data/processed/traffic_features.csv
# - data/processed/train_data.csv
# - data/processed/test_data.csv
```

### Step 6: Train Models

```bash
# Train all models (ARIMA, Random Forest, XGBoost, LSTM)
python src/models/train_all_models.py

# Or train individual models:
python src/models/train_arima.py
python src/models/train_random_forest.py
python src/models/train_xgboost.py
python src/models/train_lstm.py

# Trained models saved to models/
```

### Step 7: Evaluate Models

```bash
# Compare all models and generate evaluation report
python src/models/evaluate_models.py

# Output: 
# - models/evaluation_results.csv
# - models/evaluation_plots.png
```

### Step 8: Deploy API

```bash
# Start FastAPI server locally
cd api
python main.py

# Server runs at: http://localhost:8000
# API docs at: http://localhost:8000/docs
```

### Step 9: Launch Dashboard

```bash
# In a new terminal (keep API running)
cd dashboard
streamlit run app.py

# Dashboard opens at: http://localhost:8501
```

## Project Structure

```
smart_urban_transit/
├── README.md                          # This file
├── SETUP_GUIDE.md                     # Detailed setup instructions
├── requirements.txt                   # Python dependencies
├── config.yaml                        # Configuration file (API keys)
├── .env.example                       # Environment variables template
├── .gitignore                         # Git ignore file
│
├── data/
│   ├── raw/                           # Raw data from APIs
│   │   ├── tfl_traffic/              # TfL traffic data
│   │   ├── weather/                  # Weather data
│   │   └── dft_traffic_counts/       # Historical DfT data (download here)
│   └── processed/                     # Processed features
│       ├── traffic_features.csv      # Engineered features
│       ├── train_data.csv            # Training dataset
│       └── test_data.csv             # Test dataset
│
├── src/
│   ├── data_collection/
│   │   ├── collect_tfl_data.py       # TfL API data collector
│   │   ├── collect_weather_data.py   # Weather API collector
│   │   ├── load_dft_data.py          # Load historical DfT data
│   │   └── generate_sample_data.py   # Sample data generator (quick start)
│   │
│   ├── preprocessing/
│   │   ├── preprocess_data.py        # Main preprocessing script
│   │   ├── feature_engineering.py    # Feature creation
│   │   └── data_cleaning.py          # Data cleaning utilities
│   │
│   ├── models/
│   │   ├── train_arima.py            # ARIMA model
│   │   ├── train_random_forest.py    # Random Forest model
│   │   ├── train_xgboost.py          # XGBoost model
│   │   ├── train_lstm.py             # LSTM neural network
│   │   ├── train_all_models.py       # Train all models
│   │   └── evaluate_models.py        # Model evaluation & comparison
│   │
│   └── deployment/
│       └── model_serving.py          # Model serving utilities
│
├── models/                            # Saved trained models
│   ├── arima_model.pkl
│   ├── random_forest_model.pkl
│   ├── xgboost_model.pkl
│   ├── lstm_model.h5
│   └── best_model.pkl                # Best performing model
│
├── api/                               # FastAPI backend
│   ├── main.py                       # API entry point
│   ├── routes.py                     # API endpoints
│   ├── models.py                     # Pydantic models
│   └── utils.py                      # Helper functions
│
├── dashboard/                         # Streamlit frontend
│   ├── app.py                        # Main dashboard
│   ├── components/                   # UI components
│   └── utils.py                      # Dashboard utilities
│
├── notebooks/                         # Jupyter notebooks
│   ├── 01_data_exploration.ipynb     # EDA
│   ├── 02_feature_analysis.ipynb     # Feature analysis
│   ├── 03_model_experiments.ipynb    # Model experimentation
│   └── 04_results_visualization.ipynb # Results analysis
│
├── tests/                             # Unit tests
│   ├── test_data_collection.py
│   ├── test_preprocessing.py
│   └── test_models.py
│
└── docs/                              # Documentation
    ├── API_DOCUMENTATION.md          # API reference
    ├── MODEL_COMPARISON.md           # Model evaluation results
    ├── DEPLOYMENT_GUIDE.md           # Deployment instructions
    └── TROUBLESHOOTING.md            # Common issues & solutions
```

## Typical Workflow

### Development Phase (Weeks 1-10)
```bash
1. Setup environment and APIs
2. Collect data (7+ days recommended)
3. Preprocess and engineer features
4. Train and evaluate models
5. Select best model
```

### Deployment Phase (Weeks 11-13)
```bash
6. Deploy API locally/cloud
7. Build and test dashboard
8. Integration testing
9. Performance optimization
```

### Testing Phase (Week 14)
```bash
10. End-to-end testing
11. Documentation
12. Final report
```

## Model Comparison

The system implements and compares:

| Model | Type | Strengths | Use Case |
|-------|------|-----------|----------|
| ARIMA | Statistical | Simple, interpretable | Baseline, short-term |
| Random Forest | Ensemble | Handles non-linearity | Feature importance |
| XGBoost | Gradient Boosting | High accuracy | Best performance |
| LSTM | Deep Learning | Sequential patterns | Long-term dependencies |

Evaluation Metrics:
- **RMSE** (Root Mean Squared Error) - Primary metric
- **MAE** (Mean Absolute Error) - Average error
- **R²** (R-squared) - Variance explained

## API Endpoints

Once deployed, the API provides:

- `POST /predict` - Get traffic predictions
- `GET /health` - Check API status
- `GET /model-info` - Model metadata
- `GET /historical` - Historical predictions

Example:
```bash
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{"location": "A40", "hours_ahead": 3}'
```

## Dashboard Features

The Streamlit dashboard includes:
- **Live Predictions:** Real-time traffic forecasts
- **Historical Trends:** Past congestion patterns
- **Model Comparison:** Performance metrics
- **Weather Impact:** Correlation analysis
- **Interactive Maps:** London road network
- **Export Data:** Download predictions as CSV

## Troubleshooting

### Common Issues

**1. API Key Errors**
```
Error: Authentication failed
Solution: Check API keys in config.yaml are correct
```

**2. No Data Collected**
```
Error: Insufficient data for training
Solution: Run collect_tfl_data.py for at least 2-3 days
         OR use generate_sample_data.py for testing
```

**3. Model Training Fails**
```
Error: Not enough training samples
Solution: Ensure data/processed/ contains train_data.csv
         Run preprocess_data.py first
```

**4. API Won't Start**
```
Error: Port 8000 already in use
Solution: Kill existing process or use different port:
         python main.py --port 8001
```

**5. Dashboard Connection Error**
```
Error: Cannot connect to API
Solution: Ensure API is running at http://localhost:8000
         Check firewall settings
```

See `docs/TROUBLESHOOTING.md` for more solutions.

## Ethical & Legal Compliance

- **Data Sources:** All data from public APIs with proper attribution
- **Licensing:** TfL Open Government Licence, OpenWeatherMap ToS
- **Privacy:** No personal data collected (GDPR compliant)
- **Usage:** Advisory only - not for safety-critical decisions
- **Disclaimer:** Predictions are estimates, not guarantees

## 📝 Testing the System

### Quick Test (5 minutes)
```bash
# Generate sample data
python src/data_collection/generate_sample_data.py

# Preprocess
python src/preprocessing/preprocess_data.py

# Train quick model
python src/models/train_random_forest.py

# Start API
cd api && python main.py
```

### Full Test (7-14 days)
```bash
# Collect real data (run in background)
python src/data_collection/collect_tfl_data.py &

# Wait 7 days, then:
python src/preprocessing/preprocess_data.py
python src/models/train_all_models.py
python src/models/evaluate_models.py
```

## Dependencies

Main libraries:
- **Data:** pandas, numpy, requests
- **ML:** scikit-learn, xgboost, tensorflow
- **Stats:** statsmodels
- **API:** fastapi, uvicorn
- **Dashboard:** streamlit
- **Viz:** matplotlib, seaborn, plotly

See `requirements.txt` for complete list with versions.

## Deployment to Cloud (Optional)

### Render.com Deployment
```bash
# See docs/DEPLOYMENT_GUIDE.md for detailed instructions

1. Push code to GitHub
2. Connect Render to repository
3. Configure environment variables
4. Deploy as Web Service
```

### Streamlit Cloud Deployment
```bash
1. Push code to GitHub
2. Visit share.streamlit.io
3. Deploy dashboard/app.py
4. Configure secrets (API keys)
```

## Expected Results

Based on literature review:
- **ARIMA:** Baseline performance, RMSE ~15-20 minutes
- **Random Forest:** RMSE ~10-15 minutes
- **XGBoost:** Best performance, RMSE ~8-12 minutes
- **LSTM:** RMSE ~10-14 minutes, better for long-term

Weather features expected to improve accuracy by 10-15%.

## Documentation

Detailed documentation available in `docs/`:
- **SETUP_GUIDE.md** - Step-by-step setup
- **API_DOCUMENTATION.md** - API reference
- **MODEL_COMPARISON.md** - Model evaluation
- **DEPLOYMENT_GUIDE.md** - Cloud deployment
- **TROUBLESHOOTING.md** - Common issues

## Contributing

For dissertation purposes, contributions are limited to the student and supervisor. However, the methodology can be adapted for similar projects.

## License

This project is developed for academic purposes (MSc Dissertation).
Data sources subject to their respective licenses:
- TfL: Open Government Licence
- OpenWeatherMap: API Terms of Service
- DfT: Open Government Licence

## Contact

**Student:** Hari Rajesh Gottipati  
**Email:** [Your University Email]  
**Supervisor:** Dr. Mohamed Chahine Ghanem  
**Institution:** [Your University Name]  
**Module:** CN7000

## Acknowledgments

- Transport for London for providing open APIs
- OpenWeatherMap for weather data access
- UK Department for Transport for historical traffic data
- Dr. Mohamed Chahine Ghanem for supervision
- INRIX for traffic congestion research

## Project Timeline

- **Weeks 1-2:** Setup & Literature Review ✓
- **Weeks 3-4:** Data Collection & Preprocessing
- **Weeks 5-6:** ARIMA Baseline
- **Weeks 7-8:** Ensemble Models (RF, XGBoost)
- **Weeks 9-10:** LSTM & Model Comparison
- **Week 11:** API Development
- **Week 12:** Deployment
- **Week 13:** Dashboard & Integration
- **Week 14:** Testing & Documentation

**Submission Deadline:** 08 May 2026

---
