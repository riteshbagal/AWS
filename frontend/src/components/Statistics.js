import React from 'react';
import { BarChart3, TrendingUp, Users, Calendar } from 'lucide-react';

const Statistics = ({ statistics }) => {
  if (!statistics || statistics.error) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <p className="text-gray-500 text-center">Loading statistics...</p>
      </div>
    );
  }

  const { traffic_stats, total_records, date_range } = statistics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center mb-4">
          <BarChart3 className="w-6 h-6 text-blue-600 mr-2" />
          <h2 className="text-2xl font-bold text-gray-800">Training Data Analytics</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">Total Records</p>
            <p className="text-3xl font-bold text-blue-900">{total_records?.toLocaleString()}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-purple-700">Date Range</p>
            <p className="text-sm font-semibold text-purple-900">
              {date_range?.start}<br/>to {date_range?.end}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-700">Data Points</p>
            <p className="text-3xl font-bold text-green-900">2 Years</p>
          </div>
        </div>
      </div>

      {/* Traffic Statistics */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6">📈 Traffic Statistics</h3>
        
        {/* Overall Stats */}
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-700 mb-3">Overall Traffic</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600">Mean</p>
              <p className="text-xl font-bold text-gray-900">
                {traffic_stats?.overall?.mean?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600">Median</p>
              <p className="text-xl font-bold text-gray-900">
                {traffic_stats?.overall?.median?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600">Max</p>
              <p className="text-xl font-bold text-gray-900">
                {traffic_stats?.overall?.max?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600">Min</p>
              <p className="text-xl font-bold text-gray-900">
                {traffic_stats?.overall?.min?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600">Std Dev</p>
              <p className="text-xl font-bold text-gray-900">
                {traffic_stats?.overall?.std?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
            </div>
          </div>
        </div>

        {/* Comparison: Normal vs Festival vs Campaign */}
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-700 mb-3">🔥 Impact Comparison</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Normal Days */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <Calendar className="w-6 h-6 text-blue-600" />
                <span className="text-xs text-blue-700 font-medium">BASELINE</span>
              </div>
              <h5 className="font-bold text-gray-700 mb-2">Normal Days</h5>
              <p className="text-3xl font-bold text-blue-900 mb-1">
                {traffic_stats?.normal_days?.mean?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
              <p className="text-sm text-blue-700">
                {traffic_stats?.normal_days?.count?.toLocaleString()} records
              </p>
              <p className="text-xs text-blue-600 mt-2">1x traffic (baseline)</p>
            </div>

            {/* Festival Days */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border border-red-200">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-6 h-6 text-red-600" />
                <span className="text-xs text-red-700 font-medium">HIGH IMPACT</span>
              </div>
              <h5 className="font-bold text-gray-700 mb-2">Festival Days</h5>
              <p className="text-3xl font-bold text-red-900 mb-1">
                {traffic_stats?.festival_days?.mean?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
              <p className="text-sm text-red-700">
                {traffic_stats?.festival_days?.count?.toLocaleString()} records
              </p>
              <p className="text-xs text-red-600 mt-2 font-semibold">
                {traffic_stats?.festival_days?.multiplier?.toFixed(1)}x normal traffic 🚀
              </p>
            </div>

            {/* Campaign Days */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-6 h-6 text-orange-600" />
                <span className="text-xs text-orange-700 font-medium">MEDIUM IMPACT</span>
              </div>
              <h5 className="font-bold text-gray-700 mb-2">Campaign Days</h5>
              <p className="text-3xl font-bold text-orange-900 mb-1">
                {traffic_stats?.campaign_days?.mean?.toLocaleString('en-US', {maximumFractionDigits: 0})}
              </p>
              <p className="text-sm text-orange-700">
                {traffic_stats?.campaign_days?.count?.toLocaleString()} records
              </p>
              <p className="text-xs text-orange-600 mt-2 font-semibold">
                {traffic_stats?.campaign_days?.multiplier?.toFixed(1)}x normal traffic 🎯
              </p>
            </div>
          </div>
        </div>

        {/* Peak Hours */}
        <div>
          <h4 className="text-lg font-semibold text-gray-700 mb-3">⏰ Peak Traffic Hours</h4>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg border border-purple-200">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {statistics.top_traffic_hours && Object.entries(statistics.top_traffic_hours).map(([hour, traffic], idx) => (
                <div key={hour} className="text-center">
                  <p className="text-2xl font-bold text-purple-900">{hour}:00</p>
                  <p className="text-sm text-purple-700">
                    {traffic.toLocaleString('en-US', {maximumFractionDigits: 0})} req/h
                  </p>
                  <span className="text-xs text-purple-600">#{idx + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;