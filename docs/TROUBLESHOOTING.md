# Troubleshooting Guide

## Common Issues and Solutions

### 1. API Key Errors

**Problem:** 
```
ERROR: Please configure TfL API keys
```

**Solution:**
1. Register at https://api-portal.tfl.gov.uk/signup
2. Get your app_id and app_key
3. Edit config.yaml or create .env file with keys
4. Restart the data collection script

### 2. No Module Named Error

**Problem:**
```
ModuleNotFoundError: No module named 'pandas'
```

**Solution:**
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate    # Windows

# Reinstall requirements
pip install -r requirements.txt
```

### 3. Insufficient Data Error

**Problem:**
```
ValueError: Not enough data points for training
```

**Solution:**
Option A: Use sample data for quick start
```bash
python src/data_collection/generate_sample_data.py
python src/preprocessing/preprocess_data.py
```

Option B: Wait for more real data
- Let collect_tfl_data.py run for at least 3-7 days
- Check data status: `python src/data_collection/check_data_status.py`

### 4. Port Already in Use

**Problem:**
```
OSError: Address already in use: Port 8000
```

**Solution for Windows:**
```cmd
netstat -ano | findstr :8000
taskkill /PID <process_id> /F
```

**Solution for Mac/Linux:**
```bash
lsof -ti:8000 | xargs kill -9
```

Or use a different port:
```bash
python api/main.py --port 8001
```

### 5. TensorFlow Installation Failed

**Problem:**
```
ERROR: Could not install tensorflow
```

**Solution for Windows/Linux:**
```bash
pip install tensorflow==2.13.0
```

**Solution for macOS (Apple Silicon):**
```bash
pip install tensorflow-macos==2.13.0
```

**For older systems:**
```bash
pip install tensorflow==2.10.0
```

### 6. Dashboard Cannot Connect to API

**Problem:**
Dashboard shows "Cannot connect to API"

**Solution:**
1. Check if API is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. If not running, start API:
   ```bash
   cd api
   python main.py
   ```

3. Check firewall settings allow localhost:8000

4. Ensure both API and dashboard use same localhost

### 7. Model File Not Found

**Problem:**
```
FileNotFoundError: models/xgboost_model.pkl
```

**Solution:**
Train the models first:
```bash
python src/models/train_all_models.py
```

Or train individually:
```bash
python src/models/train_random_forest.py
python src/models/train_xgboost.py
```

### 8. Data Files Not Found

**Problem:**
```
No traffic data found in data/raw/tfl_traffic/
```

**Solution:**
Generate sample data:
```bash
python src/data_collection/generate_sample_data.py
```

Or collect real data:
```bash
python src/data_collection/collect_tfl_data.py
```

### 9. Memory Error During Training

**Problem:**
```
MemoryError: Unable to allocate array
```

**Solution:**
1. Close other applications to free RAM

2. Reduce LSTM batch size in config.yaml:
   ```yaml
   lstm:
     batch_size: 16  # Change from 32
   ```

3. Use a subset of data in train scripts:
   ```python
   train_df = train_df.sample(n=10000)  # Use 10k samples
   ```

### 10. Streamlit Not Opening

**Problem:**
Dashboard command runs but browser doesn't open

**Solution:**
1. Manually open browser to: http://localhost:8501

2. Check if port 8501 is available:
   ```bash
   streamlit run dashboard/app.py --server.port 8502
   ```

3. Check Streamlit installation:
   ```bash
   pip install --upgrade streamlit
   ```

## Getting Further Help

If issues persist:

1. Check the logs directory for error details
2. Review the README.md and SETUP_GUIDE.md
3. Ensure all prerequisites are installed
4. Try running tests: `pytest tests/`
5. Contact your supervisor for guidance

## Useful Commands

**Check Python version:**
```bash
python --version
```

**Check pip version:**
```bash
pip --version
```

**List installed packages:**
```bash
pip list
```

**Test API connection:**
```bash
curl http://localhost:8000/health
```

**Check data files:**
```bash
# Windows
dir data\raw\tfl_traffic
dir data\processed

# Mac/Linux
ls data/raw/tfl_traffic/
ls data/processed/
```

**View model files:**
```bash
# Windows
dir models

# Mac/Linux
ls -lh models/
```
