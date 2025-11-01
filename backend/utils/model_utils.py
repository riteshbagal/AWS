"""
Model Loading and Prediction Utilities
"""

import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from datetime import datetime, timedelta
from typing import Dict, List, Tuple
import logging

logger = logging.getLogger(__name__)

# Model paths
BASE_DIR = Path(__file__).parent.parent
MODELS_DIR = BASE_DIR / 'models'
DATA_DIR = BASE_DIR / 'data'

# Global variables to cache loaded models
_xgboost_model = None
_lstm_model = None
_lstm_scaler = None
_training_data = None


def load_models():
    """Load all ML models into memory"""
    global _xgboost_model, _lstm_model, _lstm_scaler, _training_data
    
    try:
        # Load XGBoost model
        xgb_path = MODELS_DIR / 'xgboost_model.pkl'
        if xgb_path.exists():
            _xgboost_model = joblib.load(xgb_path)
            logger.info("✅ XGBoost model loaded successfully")
        else:
            logger.warning(f"⚠️  XGBoost model not found at {xgb_path}")
        
        # Load LSTM model
        lstm_path = MODELS_DIR / 'lstm_model.keras'
        if lstm_path.exists():
            from tensorflow import keras
            _lstm_model = keras.models.load_model(lstm_path)
            logger.info("✅ LSTM model loaded successfully")
        else:
            logger.warning(f"⚠️  LSTM model not found at {lstm_path}")
        
        # Load LSTM scaler
        scaler_path = MODELS_DIR / 'lstm_scaler.pkl'
        if scaler_path.exists():
            _lstm_scaler = joblib.load(scaler_path)
            logger.info("✅ LSTM scaler loaded successfully")
        else:
            logger.warning(f"⚠️  LSTM scaler not found at {scaler_path}")
        
        # Load training data
        data_path = DATA_DIR / 'training_data.csv'
        if data_path.exists():
            _training_data = pd.read_csv(data_path)
            logger.info(f"✅ Training data loaded: {len(_training_data)} records")
        else:
            logger.warning(f"⚠️  Training data not found at {data_path}")
        
        return True
    except Exception as e:
        logger.error(f"❌ Error loading models: {str(e)}")
        return False


def get_xgboost_model():
    """Get loaded XGBoost model"""
    if _xgboost_model is None:
        load_models()
    return _xgboost_model


def get_lstm_model():
    """Get loaded LSTM model"""
    if _lstm_model is None:
        load_models()
    return _lstm_model


def get_lstm_scaler():
    """Get loaded LSTM scaler"""
    if _lstm_scaler is None:
        load_models()
    return _lstm_scaler


def get_training_data():
    """Get loaded training data"""
    if _training_data is None:
        load_models()
    return _training_data


def engineer_features_for_prediction(target_datetime: datetime, festival_info: Dict) -> Dict:
    """
    Engineer features for a single prediction
    Matches the training feature set
    """
    from .festival_calendar import days_to_next_festival, get_festival_proximity
    
    # Basic time features
    hour = target_datetime.hour
    day_of_week = target_datetime.weekday()
    month = target_datetime.month
    is_weekend = 1 if day_of_week in [5, 6] else 0
    
    # Festival features (TOP 3)
    festival_intensity = festival_info.get('intensity', 1.0)
    festival_proximity = get_festival_proximity(target_datetime)
    days_to_next = days_to_next_festival(target_datetime)
    
    # Campaign features
    campaign_intensity = festival_info.get('campaign_intensity', 1.0)
    
    # Cyclical encoding
    hour_sin = np.sin(2 * np.pi * hour / 24)
    hour_cos = np.cos(2 * np.pi * hour / 24)
    dow_sin = np.sin(2 * np.pi * day_of_week / 7)
    dow_cos = np.cos(2 * np.pi * day_of_week / 7)
    month_sin = np.sin(2 * np.pi * month / 12)
    month_cos = np.cos(2 * np.pi * month / 12)
    
    # Lag features (use historical averages from training data)
    training_data = get_training_data()
    if training_data is not None:
        same_hour_avg = training_data[training_data['hour'] == hour]['traffic'].mean()
        same_dow_avg = training_data[training_data['day_of_week'] == day_of_week]['traffic'].mean()
        traffic_lag_1h = same_hour_avg * 0.95  # Approximate
        traffic_lag_24h = same_hour_avg
        traffic_lag_168h = same_dow_avg
        traffic_rolling_mean_24h = same_hour_avg
        traffic_rolling_std_24h = training_data['traffic'].std() * 0.5
    else:
        # Fallback values
        traffic_lag_1h = 1000
        traffic_lag_24h = 1000
        traffic_lag_168h = 1000
        traffic_rolling_mean_24h = 1000
        traffic_rolling_std_24h = 200
    
    features = {
        'festival_intensity': festival_intensity,
        'festival_proximity': festival_proximity,
        'days_to_next_festival': days_to_next,
        'campaign_intensity': campaign_intensity,
        'hour': hour,
        'day_of_week': day_of_week,
        'month': month,
        'is_weekend': is_weekend,
        'hour_sin': hour_sin,
        'hour_cos': hour_cos,
        'dow_sin': dow_sin,
        'dow_cos': dow_cos,
        'month_sin': month_sin,
        'month_cos': month_cos,
        'traffic_lag_1h': traffic_lag_1h,
        'traffic_lag_24h': traffic_lag_24h,
        'traffic_lag_168h': traffic_lag_168h,
        'traffic_rolling_mean_24h': traffic_rolling_mean_24h,
        'traffic_rolling_std_24h': traffic_rolling_std_24h,
        'is_festival': 1 if festival_info.get('is_festival', False) else 0,
        'is_campaign': 1 if festival_info.get('is_campaign', False) else 0,
    }
    
    return features


def predict_with_xgboost(features: Dict) -> float:
    """Make prediction using XGBoost model"""
    model = get_xgboost_model()
    if model is None:
        raise Exception("XGBoost model not loaded")
    
    # Feature order must match training
    feature_order = [
        'festival_intensity', 'festival_proximity', 'days_to_next_festival',
        'campaign_intensity', 'hour', 'day_of_week', 'month', 'is_weekend',
        'hour_sin', 'hour_cos', 'dow_sin', 'dow_cos', 'month_sin', 'month_cos',
        'traffic_lag_1h', 'traffic_lag_24h', 'traffic_lag_168h',
        'traffic_rolling_mean_24h', 'traffic_rolling_std_24h',
        'is_festival', 'is_campaign'
    ]
    
    X = np.array([[features[f] for f in feature_order]])
    prediction = model.predict(X)[0]
    
    return max(0, float(prediction))  # Ensure non-negative


def predict_with_lstm(target_datetime: datetime, lookback: int = 24) -> float:
    """
    Make prediction using LSTM model
    Uses historical data for sequence
    """
    model = get_lstm_model()
    scaler = get_lstm_scaler()
    training_data = get_training_data()
    
    if model is None or scaler is None or training_data is None:
        raise Exception("LSTM model, scaler, or training data not loaded")
    
    # Get last 'lookback' hours of traffic from training data
    # In production, this would use real-time data
    recent_traffic = training_data['traffic'].tail(lookback).values
    
    # Scale the data
    recent_scaled = scaler.transform(recent_traffic.reshape(-1, 1))
    
    # Reshape for LSTM [samples, timesteps, features]
    X = recent_scaled.reshape(1, lookback, 1)
    
    # Predict
    prediction_scaled = model.predict(X, verbose=0)
    prediction = scaler.inverse_transform(prediction_scaled)[0][0]
    
    return max(0, float(prediction))


def calculate_cpu_usage(traffic: float, max_traffic: float = 10000) -> float:
    """Calculate estimated CPU usage based on traffic"""
    cpu = (traffic / max_traffic) * 80 + np.random.normal(0, 3)
    return max(10, min(100, cpu))  # Clamp between 10-100


def calculate_requests_per_min(traffic: float) -> int:
    """Calculate requests per minute from traffic"""
    return int(traffic * 0.5 + np.random.normal(0, 30))


def get_scaling_recommendation(predicted_traffic: float) -> Dict:
    """
    Recommend instance scaling based on predicted traffic
    """
    # Define traffic thresholds
    if predicted_traffic < 1500:
        instances = 2
        instance_type = "t3.small"
        reason = "Low traffic - minimal infrastructure"
    elif predicted_traffic < 3000:
        instances = 3
        instance_type = "t3.medium"
        reason = "Moderate traffic"
    elif predicted_traffic < 5000:
        instances = 5
        instance_type = "t3.large"
        reason = "High traffic"
    elif predicted_traffic < 8000:
        instances = 8
        instance_type = "t3.xlarge"
        reason = "Very high traffic"
    else:
        instances = 12
        instance_type = "t3.2xlarge"
        reason = "Extreme traffic (Festival/Campaign)"
    
    cpu_usage = calculate_cpu_usage(predicted_traffic)
    
    return {
        'recommended_instances': instances,
        'instance_type': instance_type,
        'reason': reason,
        'estimated_cpu_usage': round(cpu_usage, 2),
        'predicted_traffic': round(predicted_traffic, 2),
        'estimated_requests_per_min': calculate_requests_per_min(predicted_traffic)
    }
