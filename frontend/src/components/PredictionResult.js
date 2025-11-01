import React from 'react';
import { TrendingUp, Server, Activity, Calendar, AlertCircle } from 'lucide-react';

const PredictionResult = ({ result, onTriggerAutoscaling }) => {
  const getTrafficLevel = (traffic) => {
    if (traffic > 8000) return { label: 'Extreme', color: 'text-red-600', bg: 'bg-red-100' };
    if (traffic > 5000) return { label: 'Very High', color: 'text-orange-600', bg: 'bg-orange-100' };
    if (traffic > 3000) return { label: 'High', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    if (traffic > 1500) return { label: 'Moderate', color: 'text-blue-600', bg: 'bg-blue-100' };
    return { label: 'Low', color: 'text-green-600', bg: 'bg-green-100' };
  };

  const trafficLevel = getTrafficLevel(result.predicted_traffic);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200" data-testid="prediction-result">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Prediction Results</h2>
        <span className={`px-4 py-2 rounded-full ${trafficLevel.bg} ${trafficLevel.color} font-semibold`}>
          {trafficLevel.label} Traffic
        </span>
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-blue-700 font-medium">{result.model_used}</span>
          </div>
          <h3 className="text-4xl font-bold text-blue-900" data-testid="predicted-traffic">
            {result.predicted_traffic.toLocaleString()}
          </h3>
          <p className="text-sm text-blue-700 mt-1">Requests/Hour</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-8 h-8 text-purple-600" />
            <span className="text-sm text-purple-700 font-medium">CPU</span>
          </div>
          <h3 className="text-4xl font-bold text-purple-900">
            {result.estimated_cpu_usage.toFixed(1)}%
          </h3>
          <p className="text-sm text-purple-700 mt-1">Estimated Usage</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <Server className="w-8 h-8 text-green-600" />
            <span className="text-sm text-green-700 font-medium">RPM</span>
          </div>
          <h3 className="text-4xl font-bold text-green-900">
            {result.estimated_requests_per_min.toLocaleString()}
          </h3>
          <p className="text-sm text-green-700 mt-1">Requests/Minute</p>
        </div>
      </div>

      {/* Event Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <Calendar className="w-5 h-5 text-gray-600 mr-2" />
            <span className="font-semibold text-gray-700">Date & Time</span>
          </div>
          <p className="text-gray-900">{result.date} at {result.hour}:00</p>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <AlertCircle className="w-5 h-5 text-gray-600 mr-2" />
            <span className="font-semibold text-gray-700">Special Events</span>
          </div>
          {result.is_festival ? (
            <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
              🎉 {result.festival_name}
            </span>
          ) : result.is_campaign ? (
            <span className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">
              🎯 {result.campaign_name}
            </span>
          ) : (
            <span className="text-gray-600">Normal day</span>
          )}
        </div>
      </div>

      {/* Scaling Recommendation */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">🎯 Autoscaling Recommendation</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-sm text-gray-600">Instances</p>
            <p className="text-2xl font-bold text-indigo-700" data-testid="recommended-instances">
              {result.scaling_recommendation.recommended_instances}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Instance Type</p>
            <p className="text-lg font-semibold text-indigo-700">
              {result.scaling_recommendation.instance_type}
            </p>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-gray-600">Reason</p>
            <p className="text-sm font-medium text-gray-700">
              {result.scaling_recommendation.reason}
            </p>
          </div>
        </div>
        <button
          onClick={onTriggerAutoscaling}
          data-testid="trigger-autoscaling-btn"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all"
        >
          ⚡ Trigger AWS Autoscaling
        </button>
      </div>
    </div>
  );
};

export default PredictionResult;