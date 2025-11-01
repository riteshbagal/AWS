import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

const PredictionForm = ({ onPredict, onPredictRange, loading }) => {
  const [predictionType, setPredictionType] = useState('single');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [hour, setHour] = useState(12);
  const [model, setModel] = useState('xgboost');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (predictionType === 'single') {
      onPredict({ date, hour: parseInt(hour), model });
    } else {
      onPredictRange({ start_date: startDate, end_date: endDate, model });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center mb-6">
        <Calendar className="w-6 h-6 text-blue-600 mr-2" />
        <h2 className="text-2xl font-bold text-gray-800">Generate Prediction</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Prediction Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prediction Type
          </label>
          <div className="flex space-x-4">
            <button
              type="button"
              data-testid="single-prediction-btn"
              onClick={() => setPredictionType('single')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                predictionType === 'single'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Single Point
            </button>
            <button
              type="button"
              data-testid="range-prediction-btn"
              onClick={() => setPredictionType('range')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                predictionType === 'range'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Date Range
            </button>
          </div>
        </div>

        {/* Model Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ML Model
          </label>
          <select
            data-testid="model-select"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="xgboost">XGBoost (Recommended)</option>
            <option value="lstm">LSTM Neural Network</option>
          </select>
        </div>

        {predictionType === 'single' ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  data-testid="date-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min="2025-01-01"
                  max="2026-12-31"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hour (0-23)
                </label>
                <input
                  type="number"
                  data-testid="hour-input"
                  value={hour}
                  onChange={(e) => setHour(e.target.value)}
                  min="0"
                  max="23"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                data-testid="start-date-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                min="2025-01-01"
                max="2026-12-31"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                data-testid="end-date-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min="2025-01-01"
                max="2026-12-31"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          data-testid="predict-submit-btn"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '⏳ Generating Prediction...' : '🚀 Generate Prediction'}
        </button>
      </form>
    </div>
  );
};

export default PredictionForm;