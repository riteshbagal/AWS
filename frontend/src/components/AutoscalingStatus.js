import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Server, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AutoscalingStatus = ({ predictionResult }) => {
  const [autoscalingStatus, setAutoscalingStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAutoscalingStatus();
    // Refresh every 10 seconds
    const interval = setInterval(fetchAutoscalingStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchAutoscalingStatus = async () => {
    try {
      const response = await axios.get(`${API}/autoscaling/status`);
      setAutoscalingStatus(response.data);
    } catch (error) {
      console.error('Error fetching autoscaling status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <p className="text-gray-500 text-center">Loading autoscaling status...</p>
      </div>
    );
  }

  const isMockMode = autoscalingStatus?.is_mock_mode;
  const capacity = autoscalingStatus?.autoscaling_status;

  return (
    <div className="space-y-6">
      {/* Mode Banner */}
      <div className={`rounded-xl shadow-lg p-6 border-2 ${
        isMockMode 
          ? 'bg-yellow-50 border-yellow-300' 
          : 'bg-green-50 border-green-300'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {isMockMode ? (
              <AlertTriangle className="w-8 h-8 text-yellow-600 mr-3" />
            ) : (
              <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
            )}
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                {isMockMode ? '🔶 Mock Mode' : '✅ Live Mode'}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {isMockMode 
                  ? 'AWS credentials not configured - running in simulation mode'
                  : 'Connected to AWS - real-time autoscaling active'
                }
              </p>
            </div>
          </div>
          {isMockMode && (
            <div className="text-right">
              <p className="text-sm text-gray-600">To enable real AWS:</p>
              <p className="text-xs text-gray-500 mt-1">Add AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY to .env</p>
            </div>
          )}
        </div>
      </div>

      {/* Current Capacity */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center mb-6">
          <Server className="w-6 h-6 text-blue-600 mr-2" />
          <h2 className="text-2xl font-bold text-gray-800">Current Infrastructure Status</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
            <Activity className="w-8 h-8 text-blue-600 mb-2" />
            <p className="text-sm text-blue-700 mb-1">Current Instances</p>
            <p className="text-4xl font-bold text-blue-900" data-testid="current-instances">
              {capacity?.current_instances || 'N/A'}
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
            <p className="text-sm text-green-700 mb-1">Min Capacity</p>
            <p className="text-4xl font-bold text-green-900">
              {capacity?.min_instances || 'N/A'}
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border border-purple-200">
            <p className="text-sm text-purple-700 mb-1">Desired Capacity</p>
            <p className="text-4xl font-bold text-purple-900">
              {capacity?.desired_instances || 'N/A'}
            </p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
            <p className="text-sm text-orange-700 mb-1">Max Capacity</p>
            <p className="text-4xl font-bold text-orange-900">
              {capacity?.max_instances || 'N/A'}
            </p>
          </div>
        </div>

        {capacity?.mode && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Mode:</span> {capacity.mode}
              {capacity.note && (
                <>
                  <br/>
                  <span className="text-xs">{capacity.note}</span>
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Prediction-Based Recommendation */}
      {predictionResult && (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4">🎯 Latest Prediction Recommendation</h3>
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-lg border border-indigo-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Predicted Traffic</p>
                <p className="text-2xl font-bold text-indigo-700">
                  {predictionResult.predicted_traffic.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Recommended Instances</p>
                <p className="text-2xl font-bold text-indigo-700">
                  {predictionResult.scaling_recommendation.recommended_instances}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Instance Type</p>
                <p className="text-lg font-semibold text-indigo-700">
                  {predictionResult.scaling_recommendation.instance_type}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Est. CPU Usage</p>
                <p className="text-2xl font-bold text-indigo-700">
                  {predictionResult.estimated_cpu_usage.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-white rounded border border-indigo-200">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Reason:</span> {predictionResult.scaling_recommendation.reason}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* How It Works */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4">💡 How Predictive Autoscaling Works</h3>
        <div className="space-y-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold mr-4">
              1
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">ML Prediction</h4>
              <p className="text-sm text-gray-600">
                XGBoost/LSTM models analyze historical patterns, festivals, campaigns, and time features to predict future traffic.
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold mr-4">
              2
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">Scaling Decision</h4>
              <p className="text-sm text-gray-600">
                Based on predicted traffic, the system recommends optimal instance count and type to handle the load efficiently.
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold mr-4">
              3
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">AWS Integration</h4>
              <p className="text-sm text-gray-600">
                {isMockMode 
                  ? 'In mock mode, scaling actions are simulated. Configure AWS credentials to enable real autoscaling.'
                  : 'The system automatically scales your AWS EC2 Auto Scaling Group based on predictions.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutoscalingStatus;