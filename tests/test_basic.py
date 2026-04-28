# Test Suite for Smart Urban Transit

import pytest
import pandas as pd
from pathlib import Path

project_root = Path(__file__).parent.parent

def test_project_structure():
    """Test that key directories exist"""
    assert (project_root / "src").exists()
    assert (project_root / "data").exists()
    assert (project_root / "models").exists()
    assert (project_root / "api").exists()
    assert (project_root / "dashboard").exists()

def test_config_file():
    """Test that config file exists"""
    assert (project_root / "config.yaml").exists()

def test_requirements_file():
    """Test that requirements file exists"""
    assert (project_root / "requirements.txt").exists()

def test_data_directories():
    """Test data directory structure"""
    assert (project_root / "data" / "raw").exists()
    assert (project_root / "data" / "processed").exists()

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
