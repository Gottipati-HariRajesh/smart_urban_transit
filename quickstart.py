#!/usr/bin/env python3
"""
Quick Start Script
Runs the complete pipeline for testing
"""

import subprocess
import sys
from pathlib import Path

project_root = Path(__file__).parent

def run_command(command, description):
    print(f"\n{'='*60}")
    print(f"{description}")
    print('='*60)
    result = subprocess.run(command, shell=True, cwd=project_root)
    return result.returncode == 0

def main():
    print("="*60)
    print("SMART URBAN TRANSIT - QUICK START")
    print("="*60)
    print("This script will:")
    print("1. Generate sample data")
    print("2. Preprocess data")
    print("3. Train a quick model (Random Forest)")
    print("4. Provide next steps")
    print("="*60)

    input("Press Enter to continue...")

    steps = [
        (f"{sys.executable} src/data_collection/generate_sample_data.py", 
         "Step 1: Generating sample data"),
        (f"{sys.executable} src/preprocessing/preprocess_data.py",
         "Step 2: Preprocessing data"),
        (f"{sys.executable} src/models/train_random_forest.py",
         "Step 3: Training Random Forest model")
    ]

    for command, description in steps:
        if not run_command(command, description):
            print(f"\n❌ Error in: {description}")
            return

    print("\n" + "="*60)
    print("✓ QUICK START COMPLETE!")
    print("="*60)
    print("\nNext steps:")
    print("  1. Start API:       python api/main.py")
    print("  2. Start Dashboard: streamlit run dashboard/app.py")
    print("  3. Or train all models: python src/models/train_all_models.py")
    print("="*60)

if __name__ == "__main__":
    main()
