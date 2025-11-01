import React, { useState } from 'react';
import { GitCompare, TrendingUp, TrendingDown } from 'lucide-react';

const ModelComparison = ({ onCompare, comparisonData, loading }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [hour, setHour] = useState(12);

  const handleSubmit = (e) => {
    e.preventDefault();
    onCompare({ date, hour: parseInt(hour) });
  };

  return (
    <div className="space-y-6">
      {/* Comparison Form */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center mb-6">
          <GitCompare className="w-6 h-6 text-purple-600 mr-2" />
          <h2 className="text-2xl font-bold text-gray-800">XGBoost vs LSTM Comparison</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                data-testid="comparison-date-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min="2025-01-01"
                max="2026-12-31"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hour (0-23)
              </label>
              <input
                type="number"
                data-testid="comparison-hour-input"
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                min="0"
                max="23"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <button
            type="submit"
            data-testid="compare-models-btn"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '⏳ Comparing Models...' : '🔬 Compare Models'}
          </button>
        </form>
      </div>

      {/* Comparison Results */}
      {comparisonData && (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200" data-testid="comparison-results">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Comparison Results</h3>

          {/* Event Info */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">
              <span className="font-semibold">Date:</span> {comparisonData.date} at {comparisonData.hour}:00
            </p>
            {comparisonData.event_info.is_festival && (
              <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                🎉 {comparisonData.event_info.festival_name}
              </span>
            )}
            {comparisonData.event_info.is_campaign && (
              <span className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium ml-2">
                🎯 {comparisonData.event_info.campaign_name}
              </span>
            )}
          </div>

          {/* Model Predictions Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* XGBoost */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border-2 border-blue-300">
              <h4 className="text-lg font-bold text-blue-900 mb-4">🌳 XGBoost Model</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-blue-700">Predicted Traffic</p>
                  <p className="text-3xl font-bold text-blue-900">
                    {comparisonData.xgboost.predicted_traffic.toLocaleString()}
                  </p>
                  <p className="text-xs text-blue-600">requests/hour</p>
                </div>
                <div className="pt-3 border-t border-blue-200">
                  <p className="text-xs text-blue-700 mb-2">Scaling Recommendation</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white bg-opacity-50 p-2 rounded">
                      <p className="text-xs text-blue-700">Instances</p>
                      <p className="text-lg font-bold text-blue-900">
                        {comparisonData.xgboost.scaling.recommended_instances}
                      </p>
                    </div>
                    <div className="bg-white bg-opacity-50 p-2 rounded">
                      <p className="text-xs text-blue-700">Type</p>
                      <p className="text-sm font-semibold text-blue-900">
                        {comparisonData.xgboost.scaling.instance_type}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 mt-2">
                    {comparisonData.xgboost.scaling.reason}
                  </p>
                </div>
              </div>
            </div>

            {/* LSTM */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border-2 border-purple-300">
              <h4 className="text-lg font-bold text-purple-900 mb-4">🧠 LSTM Neural Network</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-purple-700">Predicted Traffic</p>
                  <p className="text-3xl font-bold text-purple-900">
                    {comparisonData.lstm.predicted_traffic.toLocaleString()}
                  </p>
                  <p className="text-xs text-purple-600">requests/hour</p>
                </div>
                <div className="pt-3 border-t border-purple-200">
                  <p className="text-xs text-purple-700 mb-2">Scaling Recommendation</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white bg-opacity-50 p-2 rounded">
                      <p className="text-xs text-purple-700">Instances</p>
                      <p className="text-lg font-bold text-purple-900">
                        {comparisonData.lstm.scaling.recommended_instances}
                      </p>
                    </div>
                    <div className="bg-white bg-opacity-50 p-2 rounded">
                      <p className="text-xs text-purple-700">Type</p>
                      <p className="text-sm font-semibold text-purple-900">
                        {comparisonData.lstm.scaling.instance_type}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-purple-600 mt-2">
                    {comparisonData.lstm.scaling.reason}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Comparison Metrics */}
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-lg border border-gray-300">
            <h4 className="text-lg font-bold text-gray-800 mb-4">📊 Comparison Metrics</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-sm text-gray-600 mb-1">Difference</p>
                <div className="flex items-center">
                  {comparisonData.xgboost.predicted_traffic > comparisonData.lstm.predicted_traffic ? (
                    <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600 mr-2" />
                  )}
                  <p className="text-2xl font-bold text-gray-900">
                    {comparisonData.difference.toLocaleString()}
                  </p>
                </div>
                <p className="text-xs text-gray-600 mt-1">requests/hour variance</p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-sm text-gray-600 mb-1">Average Prediction</p>
                <p className="text-2xl font-bold text-gray-900">
                  {comparisonData.average_prediction.toLocaleString()}
                </p>
                <p className="text-xs text-gray-600 mt-1">Combined estimate</p>
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <p className="text-sm text-gray-600 mb-1">Variance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {((comparisonData.difference / comparisonData.average_prediction) * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-gray-600 mt-1">Relative difference</p>
              </div>
            </div>
          </div>

          {/* Analysis */}
          <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <p className="text-sm text-blue-900">
              <span className="font-semibold">📌 Analysis:</span>{' '}
              {comparisonData.difference < 500 
                ? 'Both models show strong agreement. Predictions are highly reliable.'
                : comparisonData.difference < 1000
                ? 'Models show good agreement with minor variance. Consider using the average.'
                : 'Significant variance detected. Consider ensemble approach or further analysis.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelComparison;