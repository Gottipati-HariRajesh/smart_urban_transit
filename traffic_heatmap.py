import pandas as pd
import folium
from folium.plugins import HeatMap
from pathlib import Path

project_root = Path(__file__).parent

print("Loading London traffic dataset...")

df = pd.read_csv(project_root / "data/processed/dft_london_traffic.csv")

# Remove rows without coordinates
df = df.dropna(subset=["latitude", "longitude"])

# Sample data for faster visualization
df = df.sample(50000)

print("Creating heatmap...")

map_center = [51.5074, -0.1278]

traffic_map = folium.Map(location=map_center, zoom_start=11)

heat_data = df[["latitude", "longitude", "delay_minutes"]].values.tolist()

HeatMap(
    heat_data,
    radius=10,
    blur=15,
    max_zoom=13
).add_to(traffic_map)

output_path = project_root / "london_traffic_heatmap.html"

traffic_map.save(output_path)

print("Heatmap saved to:", output_path)