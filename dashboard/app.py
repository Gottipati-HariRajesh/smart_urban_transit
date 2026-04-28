#!/usr/bin/env python3
"""Streamlit Dashboard for Smart Urban Transit"""

import streamlit as st
import requests
import pandas as pd
import plotly.express as px
from datetime import datetime
from pathlib import Path

API_URL = "http://localhost:8000"

st.set_page_config(
    page_title="Smart Urban Transit",
    page_icon="🚦",
    layout="wide"
)

st.title("🚦 Smart Urban Transit - London Traffic Predictions")
st.markdown("*Machine Learning-based traffic congestion forecasting*")

# Sidebar
st.sidebar.header("Prediction Settings")

location = st.sidebar.selectbox(
    "Select Road",
    ["A40", "A4", "A406", "A205", "A2", "M25", "M4", "M1"]
)

hours_ahead = st.sidebar.slider("Hours Ahead", 1, 24, 3)

st.sidebar.markdown("---")
st.sidebar.header("Weather Conditions")

temp = st.sidebar.slider("Temperature (°C)", -5, 35, 15)
humidity = st.sidebar.slider("Humidity (%)", 30, 100, 70)
wind_speed = st.sidebar.slider("Wind Speed (m/s)", 0, 30, 5)
is_raining = st.sidebar.checkbox("Is it raining?", value=False)

# Main content
col1, col2 = st.columns([2, 1])

with col1:
    st.header("Traffic Prediction")

    if st.button("🔮 Predict Traffic Delay", type="primary"):
        with st.spinner("Predicting..."):
            try:
                response = requests.post(
                    f"{API_URL}/predict",
                    json={
                        "location": location,
                        "hours_ahead": hours_ahead,
                        "weather_temp": temp,
                        "weather_humidity": humidity,
                        "weather_wind_speed": wind_speed,
                        "is_raining": is_raining
                    },
                    timeout=10
                )

                if response.status_code == 200:
                    data = response.json()

                    st.success("Prediction Complete!")

                    metric_col1, metric_col2, metric_col3 = st.columns(3)

                    with metric_col1:
                        st.metric("Predicted Delay", f"{data['predicted_delay_minutes']:.1f} min")

                    with metric_col2:
                        st.metric("Confidence", data['confidence_level'].upper())

                    with metric_col3:
                        st.metric("Location", data['location'])

                    delay = data['predicted_delay_minutes']
                    if delay < 10:
                        st.info("✅ Low Delay - Traffic flowing normally")
                    elif delay < 25:
                        st.warning("⚠️ Moderate Delay - Some congestion expected")
                    else:
                        st.error("🚨 High Delay - Significant congestion expected")

                    with st.expander("View Prediction Details"):
                        st.json(data)

                else:
                    st.error(f"API Error: {response.status_code}")

            except requests.exceptions.ConnectionError:
                st.error("Cannot connect to API. Please ensure the API server is running.")
                st.code("python api/main.py")
            except Exception as e:
                st.error(f"Error: {str(e)}")

with col2:
    st.header("Current Settings")
    st.info(f"Location: {location}")
    st.info(f"Prediction Time: {hours_ahead}h ahead")
    st.info(f"Temperature: {temp}°C")
    st.info(f"Humidity: {humidity}%")
    st.info(f"Wind: {wind_speed} m/s")
    st.info(f"Rain: {'Yes' if is_raining else 'No'}")

st.markdown("---")
st.header("📊 Historical Patterns")

try:
    project_root = Path(__file__).parent.parent
    processed_data = project_root / "data" / "processed" / "traffic_features.csv"

    if processed_data.exists():
        df = pd.read_csv(processed_data, nrows=1000)

        col1, col2 = st.columns(2)

        with col1:
            hourly_delay = df.groupby('hour')['delay_minutes'].mean()
            fig1 = px.line(x=hourly_delay.index, y=hourly_delay.values,
                          labels={'x': 'Hour of Day', 'y': 'Average Delay (min)'},
                          title='Average Delay by Hour')
            st.plotly_chart(fig1, use_container_width=True)

        with col2:
            dow_delay = df.groupby('day_of_week')['delay_minutes'].mean()
            days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            fig2 = px.bar(x=days, y=dow_delay.values,
                         labels={'x': 'Day of Week', 'y': 'Average Delay (min)'},
                         title='Average Delay by Day of Week')
            st.plotly_chart(fig2, use_container_width=True)
    else:
        st.info("No historical data available. Run data collection first.")

except Exception as e:
    st.warning(f"Could not load historical data: {e}")

st.markdown("---")
st.caption("Smart Urban Transit | MSc Dissertation Project 2025/2026")
