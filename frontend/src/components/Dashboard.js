import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import PredictionForm from './PredictionForm';
import PredictionResult from './PredictionResult';
import TrafficChart from './TrafficChart';
import FestivalCalendar from './FestivalCalendar';
import Statistics from './Statistics';
import AutoscalingStatus from './AutoscalingStatus';
import ModelComparison from './ModelComparison';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('predict');
  const [predictionResult, setPredictionResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rangeData, setRangeData] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [festivals, setFestivals] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);

  // Fetch statistics on mount
  useEffect(() => {
    fetchStatistics();
    fetchFestivals();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await axios.get(`${API}/statistics`);
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchFestivals = async () => {
    try {
      const response = await axios.get(`${API}/festivals`);
      setFestivals(response.data.all_events || []);
    } catch (error) {
      console.error('Error fetching festivals:', error);
    }
  };

  const handlePredict = async (data) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/predict`, data);
      setPredictionResult(response.data);
      toast.success('Prediction generated successfully!');
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error('Failed to generate prediction');
    } finally {
      setLoading(false);
    }
  };

  const handlePredictRange = async (data) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/predict-range`, data);
      setRangeData(response.data);
      toast.success('Range prediction generated!');
    } catch (error) {
      console.error('Range prediction error:', error);
      toast.error('Failed to generate range prediction');
    } finally {
      setLoading(false);
    }
  };

  const handleCompareModels = async (data) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/compare-models`, data);
      setComparisonData(response.data);
      toast.success('Model comparison complete!');
    } catch (error) {
      console.error('Comparison error:', error);
      toast.error('Failed to compare models');
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerAutoscaling = async () => {
    if (!predictionResult) {
      toast.error('Generate a prediction first!');
      return;
    }

    try {
      const response = await axios.post(`${API}/autoscaling/trigger`, {
        prediction_data: predictionResult.scaling_recommendation
      });
      toast.success('Autoscaling triggered: ' + response.data.message);
    } catch (error) {
      console.error('Autoscaling error:', error);
      toast.error('Failed to trigger autoscaling');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              🚀 AI Predictive Autoscaling System
            </h1>
            <p className="mt-2 text-gray-600">Intelligent traffic forecasting with XGBoost & LSTM models</p>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex space-x-8 border-t border-gray-200">
            <button
              data-testid="predict-tab"
              onClick={() => setActiveTab('predict')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'predict'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Predict
            </button>
            <button
              data-testid="analytics-tab"
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analytics'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📈 Analytics
            </button>
            <button
              data-testid="calendar-tab"
              onClick={() => setActiveTab('calendar')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'calendar'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🗓️ Festival Calendar
            </button>
            <button
              data-testid="autoscaling-tab"
              onClick={() => setActiveTab('autoscaling')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'autoscaling'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              ⚙️ Autoscaling
            </button>
            <button
              data-testid="comparison-tab"
              onClick={() => setActiveTab('comparison')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'comparison'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔬 Model Comparison
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'predict' && (
          <div className="space-y-6">
            <PredictionForm
              onPredict={handlePredict}
              onPredictRange={handlePredictRange}
              loading={loading}
            />
            {predictionResult && (
              <PredictionResult
                result={predictionResult}
                onTriggerAutoscaling={handleTriggerAutoscaling}
              />
            )}
            {rangeData && (
              <TrafficChart data={rangeData.predictions} />
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <Statistics statistics={statistics} />
        )}

        {activeTab === 'calendar' && (
          <FestivalCalendar festivals={festivals} />
        )}

        {activeTab === 'autoscaling' && (
          <AutoscalingStatus predictionResult={predictionResult} />
        )}

        {activeTab === 'comparison' && (
          <ModelComparison
            onCompare={handleCompareModels}
            comparisonData={comparisonData}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;