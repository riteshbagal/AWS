# 🚀 AI-Driven Predictive Autoscaling System

A complete full-stack application that uses Machine Learning (XGBoost & LSTM) to predict website traffic and automatically scale AWS infrastructure based on Indian festivals, campaigns, and historical patterns.

## 🎯 Features

### 🧠 Machine Learning Models
- **XGBoost** - Gradient boosting model for tabular data prediction
- **LSTM Neural Network** - Sequential pattern recognition for time-series forecasting
- **Festival-Aware** - Hardcoded Indian festivals & campaigns (2025-2026)
- **Feature Engineering** - Advanced time-based features, lag features, and cyclical encoding

### 📊 Dashboard Features
- **Real-time Traffic Prediction** - Single point and date range predictions
- **Model Comparison** - Compare XGBoost vs LSTM predictions side-by-side
- **Festival Calendar** - View all Indian festivals and sales campaigns
- **Analytics Dashboard** - Training data statistics and traffic patterns
- **Autoscaling Monitor** - Track AWS autoscaling status (Mock & Real modes)
- **Visual Charts** - Interactive traffic forecasting with Recharts

### ☁️ AWS Integration
- **Mock Mode** - Simulation without AWS credentials (for testing)
- **Real Mode** - Actual AWS EC2 Auto Scaling Group integration
- **Intelligent Scaling** - Traffic-based instance recommendations
- **Multiple Instance Types** - t3.small to t3.2xlarge based on load

## 🚦 Quick Start

### Access the Application
- **Frontend Dashboard**: Available at your Emergent app URL
- **Backend API**: Available at `{YOUR_URL}/api`

### Test Predictions
1. Go to **Predict Tab**
2. Select a date (2025-2026)
3. Choose model (XGBoost recommended)
4. Click "Generate Prediction"
5. View detailed results with autoscaling recommendations

### Try Festival Predictions
Test with these high-traffic dates:
- **Diwali**: 2025-10-20 (expect 7-8x normal traffic)
- **Holi**: 2025-03-14 (expect 5-7x normal traffic)
- **Republic Day**: 2025-01-26 (campaign traffic boost)

## 🎨 Dashboard Overview

### 1. Prediction Tab
- Single point or date range predictions
- Real-time traffic forecasting
- CPU usage estimation
- Autoscaling recommendations

### 2. Analytics Tab
- Training data statistics
- Normal vs Festival traffic comparison
- Peak hours analysis
- Traffic multipliers

### 3. Festival Calendar
- All Indian festivals (2025-2026)
- Sales campaigns
- Search and filter functionality

### 4. Autoscaling Status
- Current AWS infrastructure
- Mock/Real mode indicator
- Capacity monitoring

### 5. Model Comparison
- XGBoost vs LSTM side-by-side
- Variance analysis
- Agreement indicators

## 📊 Training Data Insights

- **17,521 records** (2 years of hourly data)
- **Date Range**: Jan 2023 - Dec 2024
- **Normal Days**: ~1,366 req/hour (baseline)
- **Festival Days**: ~8,938 req/hour (6.5x spike) 🎉
- **Campaign Days**: ~5,451 req/hour (4x boost) 🎯

## ☁️ AWS Integration

### Current: Mock Mode
System runs in simulation mode without AWS credentials. Perfect for testing!

### Enable Real AWS Autoscaling

Add to `/app/backend/.env`:
```bash
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
AWS_ASG_NAME=your-asg-name
```

Then restart backend:
```bash
sudo supervisorctl restart backend
```

## 🧪 API Testing

### Test Endpoints
```bash
# Health check
curl http://localhost:8001/api/

# Diwali prediction (high traffic)
curl -X POST http://localhost:8001/api/predict \
  -H "Content-Type: application/json" \
  -d '{"date": "2025-10-20", "hour": 14, "model": "xgboost"}'

# Get all festivals
curl http://localhost:8001/api/festivals

# View statistics
curl http://localhost:8001/api/statistics
```

## 📈 Scaling Logic

```
< 1,500 req/h  → 2 x t3.small    (Low)
< 3,000 req/h  → 3 x t3.medium   (Moderate)
< 5,000 req/h  → 5 x t3.large    (High)
< 8,000 req/h  → 8 x t3.xlarge   (Very High)
> 8,000 req/h  → 12 x t3.2xlarge (Festival!)
```

## 🗓️ Hardcoded Events (2025-2026)

### Major Festivals
- **Diwali**: Oct 20, 2025 & Nov 8, 2026
- **Holi**: Mar 14, 2025 & Mar 4, 2026
- **Eid al-Fitr**: Mar 31, 2025 & Mar 21, 2026
- **Christmas**: Dec 25
- And 15+ more festivals

### Sales Campaigns
- Republic Day Sale, Independence Day Sale
- Black Friday, Cyber Monday
- Diwali Mega Sale, Year End Sale
- And 10+ more campaigns

## 🏗️ Technical Stack

**Backend**: Python, FastAPI, XGBoost, TensorFlow, MongoDB
**Frontend**: React, Tailwind CSS, Recharts, Radix UI
**ML Models**: XGBoost (RMSE: ~850), LSTM (RMSE: ~950)
**Infrastructure**: AWS EC2 Auto Scaling, Supervisor, Nginx

## 📁 Project Structure

```
/app/
├── backend/
│   ├── server.py                 # FastAPI server
│   ├── models/                   # ML models (XGBoost, LSTM)
│   ├── data/                     # Training data
│   └── utils/                    # Utilities & AWS integration
├── frontend/
│   └── src/
│       ├── App.js
│       └── components/           # React components
```

## 🐛 Troubleshooting

### Check Backend
```bash
# View logs
tail -f /var/log/supervisor/backend.err.log

# Test API
curl http://localhost:8001/api/
```

### Check Frontend
```bash
# View logs
tail -f /var/log/supervisor/frontend.out.log

# Restart all services
sudo supervisorctl restart all
```

## 🚀 Features Highlights

✅ **Festival Detection**: Automatically detects 18 Indian festivals
✅ **Campaign Tracking**: 17 pre-configured sales campaigns
✅ **Dual Models**: XGBoost (fast) + LSTM (sequential)
✅ **Real-time Charts**: Interactive traffic visualization
✅ **Mock AWS**: Test without credentials
✅ **Production Ready**: Plug in AWS keys and go live

## 📝 Key Metrics

- **6.5x** traffic spike on festival days
- **4x** traffic boost on campaign days
- **Peak Hours**: 8 PM (2,793 req/h average)
- **17,521** training data points
- **2 years** of historical patterns

## 🎯 Perfect For

- E-commerce platforms
- High-traffic websites
- Festival-driven businesses
- Event-based applications
- Indian market businesses

---

**🌟 Built with AI-powered ML for intelligent infrastructure scaling**
**🎯 Special Feature: Festival-aware predictions with 6.5x spike detection!**

For detailed documentation, check `/app/backend/` and `/app/frontend/` folders.
