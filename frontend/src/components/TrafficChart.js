import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';

const TrafficChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <p className="text-gray-500 text-center">No data available</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = data.map(item => ({
    datetime: `${item.date} ${item.hour}:00`,
    traffic: item.predicted_traffic,
    isFestival: item.is_festival,
    isCampaign: item.is_campaign,
    displayDate: new Date(item.datetime).toLocaleDateString(),
    displayTime: `${item.hour}:00`
  }));

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200" data-testid="traffic-chart">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📈 Traffic Forecast Timeline</h2>
      
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="displayDate" 
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
              label={{ value: 'Traffic (req/hour)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
                      <p className="font-semibold text-gray-800 mb-2">{data.datetime}</p>
                      <p className="text-purple-600 font-medium">
                        Traffic: {data.traffic.toLocaleString()} req/hour
                      </p>
                      {data.isFestival && (
                        <span className="inline-block mt-2 bg-red-100 text-red-800 px-2 py-1 rounded text-xs">
                          🎉 Festival Day
                        </span>
                      )}
                      {data.isCampaign && (
                        <span className="inline-block mt-2 bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs ml-1">
                          🎯 Campaign Day
                        </span>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area 
              type="monotone" 
              dataKey="traffic" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorTraffic)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-700">Total Points</p>
          <p className="text-2xl font-bold text-blue-900">{data.length}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-purple-700">Avg Traffic</p>
          <p className="text-2xl font-bold text-purple-900">
            {(data.reduce((sum, d) => sum + d.predicted_traffic, 0) / data.length).toLocaleString('en-US', {maximumFractionDigits: 0})}
          </p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <p className="text-sm text-red-700">Festival Days</p>
          <p className="text-2xl font-bold text-red-900">
            {data.filter(d => d.is_festival).length}
          </p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <p className="text-sm text-orange-700">Campaign Days</p>
          <p className="text-2xl font-bold text-orange-900">
            {data.filter(d => d.is_campaign).length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TrafficChart;