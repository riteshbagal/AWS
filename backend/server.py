from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

# Import custom utilities
from utils.festival_calendar import (
    get_event_info, 
    get_all_festivals_in_range,
    get_festival_intensity,
    is_festival,
    is_campaign
)
from utils.model_utils import (
    load_models,
    engineer_features_for_prediction,
    predict_with_xgboost,
    predict_with_lstm,
    get_scaling_recommendation,
    get_training_data
)
from utils.aws_autoscaler import get_autoscaler

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="AI Predictive Autoscaling API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load ML models on startup
@app.on_event("startup")
async def startup_event():
    logger.info("🚀 Starting AI Predictive Autoscaling System...")
    success = load_models()
    if success:
        logger.info("✅ All models loaded successfully")
    else:
        logger.warning("⚠️  Some models failed to load")


# ============================================
# PYDANTIC MODELS
# ============================================

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class PredictionRequest(BaseModel):
    date: str  # Format: YYYY-MM-DD
    hour: Optional[int] = 12  # Default to noon
    model: Optional[str] = "xgboost"  # xgboost or lstm

class PredictionRangeRequest(BaseModel):
    start_date: str  # Format: YYYY-MM-DD
    end_date: str
    model: Optional[str] = "xgboost"

class PredictionResponse(BaseModel):
    date: str
    hour: int
    model_used: str
    predicted_traffic: float
    estimated_cpu_usage: float
    estimated_requests_per_min: int
    is_festival: bool
    festival_name: str
    is_campaign: bool
    campaign_name: str
    scaling_recommendation: dict
    timestamp: str

class AutoscalingTriggerRequest(BaseModel):
    prediction_data: dict


# ============================================
# BASIC ROUTES
# ============================================

@api_router.get("/")
async def root():
    return {
        "message": "AI Predictive Autoscaling System API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "prediction": "/api/predict",
            "prediction_range": "/api/predict-range",
            "compare_models": "/api/compare-models",
            "festivals": "/api/festivals",
            "autoscaling": "/api/autoscaling/trigger",
            "statistics": "/api/statistics"
        }
    }

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# ============================================
# PREDICTION ENDPOINTS
# ============================================

@api_router.post("/predict", response_model=PredictionResponse)
async def predict_traffic(request: PredictionRequest):
    """
    Predict traffic for a specific date and hour
    """
    try:
        # Parse date
        target_date = datetime.strptime(request.date, '%Y-%m-%d')
        target_datetime = target_date.replace(hour=request.hour)
        date_str = target_date.strftime('%Y-%m-%d')
        
        # Get festival/campaign info
        event_info = get_event_info(date_str)
        festival_intensity = get_festival_intensity(date_str)
        
        # Add intensity to event info
        event_info['intensity'] = festival_intensity
        event_info['campaign_intensity'] = festival_intensity if event_info['is_campaign'] else 1.0
        
        # Engineer features
        features = engineer_features_for_prediction(target_datetime, event_info)
        
        # Make prediction based on model choice
        if request.model.lower() == "lstm":
            predicted_traffic = predict_with_lstm(target_datetime)
            model_used = "LSTM"
        else:
            predicted_traffic = predict_with_xgboost(features)
            model_used = "XGBoost"
        
        # Get scaling recommendation
        scaling_rec = get_scaling_recommendation(predicted_traffic)
        
        # Save prediction to database
        prediction_doc = {
            "id": str(uuid.uuid4()),
            "date": date_str,
            "hour": request.hour,
            "model": model_used,
            "predicted_traffic": predicted_traffic,
            "scaling_recommendation": scaling_rec,
            "event_info": event_info,
            "timestamp": datetime.utcnow().isoformat()
        }
        await db.predictions.insert_one(prediction_doc)
        
        return PredictionResponse(
            date=date_str,
            hour=request.hour,
            model_used=model_used,
            predicted_traffic=round(predicted_traffic, 2),
            estimated_cpu_usage=scaling_rec['estimated_cpu_usage'],
            estimated_requests_per_min=scaling_rec['estimated_requests_per_min'],
            is_festival=event_info['is_festival'],
            festival_name=event_info['festival_name'],
            is_campaign=event_info['is_campaign'],
            campaign_name=event_info['campaign_name'],
            scaling_recommendation=scaling_rec,
            timestamp=datetime.utcnow().isoformat()
        )
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@api_router.post("/predict-range")
async def predict_traffic_range(request: PredictionRangeRequest):
    """
    Predict traffic for a date range (hourly predictions)
    """
    try:
        start = datetime.strptime(request.start_date, '%Y-%m-%d')
        end = datetime.strptime(request.end_date, '%Y-%m-%d')
        
        if (end - start).days > 30:
            raise HTTPException(status_code=400, detail="Date range too large. Maximum 30 days.")
        
        predictions = []
        current = start
        
        while current <= end:
            for hour in range(0, 24, 3):  # Every 3 hours to avoid too much data
                date_str = current.strftime('%Y-%m-%d')
                target_datetime = current.replace(hour=hour)
                
                event_info = get_event_info(date_str)
                festival_intensity = get_festival_intensity(date_str)
                event_info['intensity'] = festival_intensity
                event_info['campaign_intensity'] = festival_intensity if event_info['is_campaign'] else 1.0
                
                features = engineer_features_for_prediction(target_datetime, event_info)
                
                if request.model.lower() == "lstm":
                    pred_traffic = predict_with_lstm(target_datetime)
                else:
                    pred_traffic = predict_with_xgboost(features)
                
                predictions.append({
                    "datetime": target_datetime.isoformat(),
                    "date": date_str,
                    "hour": hour,
                    "predicted_traffic": round(pred_traffic, 2),
                    "is_festival": event_info['is_festival'],
                    "is_campaign": event_info['is_campaign'],
                    "event_name": event_info.get('festival_name') if event_info['is_festival'] 
                                  else event_info.get('campaign_name', 'None')
                })
            
            current += timedelta(days=1)
        
        return {
            "start_date": request.start_date,
            "end_date": request.end_date,
            "model_used": request.model.upper(),
            "total_predictions": len(predictions),
            "predictions": predictions
        }
        
    except Exception as e:
        logger.error(f"Range prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Range prediction failed: {str(e)}")


@api_router.post("/compare-models")
async def compare_models(request: PredictionRequest):
    """
    Compare XGBoost and LSTM predictions for the same input
    """
    try:
        target_date = datetime.strptime(request.date, '%Y-%m-%d')
        target_datetime = target_date.replace(hour=request.hour)
        date_str = target_date.strftime('%Y-%m-%d')
        
        event_info = get_event_info(date_str)
        festival_intensity = get_festival_intensity(date_str)
        event_info['intensity'] = festival_intensity
        event_info['campaign_intensity'] = festival_intensity if event_info['is_campaign'] else 1.0
        
        features = engineer_features_for_prediction(target_datetime, event_info)
        
        # Get both predictions
        xgb_pred = predict_with_xgboost(features)
        lstm_pred = predict_with_lstm(target_datetime)
        
        xgb_scaling = get_scaling_recommendation(xgb_pred)
        lstm_scaling = get_scaling_recommendation(lstm_pred)
        
        return {
            "date": date_str,
            "hour": request.hour,
            "event_info": event_info,
            "xgboost": {
                "predicted_traffic": round(xgb_pred, 2),
                "scaling": xgb_scaling
            },
            "lstm": {
                "predicted_traffic": round(lstm_pred, 2),
                "scaling": lstm_scaling
            },
            "difference": round(abs(xgb_pred - lstm_pred), 2),
            "average_prediction": round((xgb_pred + lstm_pred) / 2, 2)
        }
        
    except Exception as e:
        logger.error(f"Model comparison error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")


# ============================================
# FESTIVAL & CALENDAR ENDPOINTS
# ============================================

@api_router.get("/festivals")
async def get_festivals(start_date: str = "2025-01-01", end_date: str = "2026-12-31"):
    """
    Get all festivals and campaigns in a date range
    """
    try:
        events = get_all_festivals_in_range(start_date, end_date)
        
        festivals = [e for e in events if e['type'] == 'festival']
        campaigns = [e for e in events if e['type'] == 'campaign']
        
        return {
            "start_date": start_date,
            "end_date": end_date,
            "total_events": len(events),
            "total_festivals": len(festivals),
            "total_campaigns": len(campaigns),
            "festivals": festivals,
            "campaigns": campaigns,
            "all_events": events
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/festival-check/{date}")
async def check_festival(date: str):
    """
    Check if a specific date is a festival or campaign
    """
    try:
        event_info = get_event_info(date)
        intensity = get_festival_intensity(date)
        event_info['traffic_multiplier'] = intensity
        return event_info
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# AUTOSCALING ENDPOINTS
# ============================================

@api_router.post("/autoscaling/trigger")
async def trigger_autoscaling(request: AutoscalingTriggerRequest):
    """
    Trigger AWS autoscaling based on prediction
    """
    try:
        autoscaler = get_autoscaler()
        result = autoscaler.trigger_predictive_scaling(request.prediction_data)
        
        # Log to database
        log_doc = {
            "id": str(uuid.uuid4()),
            "action": "autoscaling_trigger",
            "result": result,
            "timestamp": datetime.utcnow().isoformat()
        }
        await db.autoscaling_logs.insert_one(log_doc)
        
        return result
        
    except Exception as e:
        logger.error(f"Autoscaling trigger error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Autoscaling failed: {str(e)}")


@api_router.get("/autoscaling/status")
async def get_autoscaling_status():
    """
    Get current AWS autoscaling status
    """
    try:
        autoscaler = get_autoscaler()
        capacity = autoscaler.get_current_capacity()
        
        return {
            "timestamp": datetime.utcnow().isoformat(),
            "autoscaling_status": capacity,
            "is_mock_mode": autoscaler.is_mock
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# STATISTICS & ANALYTICS
# ============================================

@api_router.get("/statistics")
async def get_statistics():
    """
    Get training data statistics and model info
    """
    try:
        training_data = get_training_data()
        
        if training_data is None:
            return {"error": "Training data not available"}
        
        # Calculate statistics
        normal_days = training_data[training_data['is_festival'] == 0]
        festival_days = training_data[training_data['is_festival'] == 1]
        campaign_days = training_data[training_data['is_campaign'] == 1]
        
        stats = {
            "total_records": len(training_data),
            "date_range": {
                "start": training_data['timestamp'].min(),
                "end": training_data['timestamp'].max()
            },
            "traffic_stats": {
                "overall": {
                    "mean": float(training_data['traffic'].mean()),
                    "median": float(training_data['traffic'].median()),
                    "max": float(training_data['traffic'].max()),
                    "min": float(training_data['traffic'].min()),
                    "std": float(training_data['traffic'].std())
                },
                "normal_days": {
                    "mean": float(normal_days['traffic'].mean()),
                    "count": len(normal_days)
                },
                "festival_days": {
                    "mean": float(festival_days['traffic'].mean()),
                    "count": len(festival_days),
                    "multiplier": float(festival_days['traffic'].mean() / normal_days['traffic'].mean())
                },
                "campaign_days": {
                    "mean": float(campaign_days['traffic'].mean()),
                    "count": len(campaign_days),
                    "multiplier": float(campaign_days['traffic'].mean() / normal_days['traffic'].mean())
                }
            },
            "top_traffic_hours": training_data.groupby('hour')['traffic'].mean().sort_values(ascending=False).head(5).to_dict()
        }
        
        return stats
        
    except Exception as e:
        logger.error(f"Statistics error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.get("/predictions/history")
async def get_prediction_history(limit: int = 50):
    """
    Get recent prediction history from database
    """
    try:
        predictions = await db.predictions.find(
            {}, 
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        
        return {
            "total": len(predictions),
            "predictions": predictions
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
