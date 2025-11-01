import React, { useState } from 'react';
import { CalendarDays, Search } from 'lucide-react';

const FestivalCalendar = ({ festivals }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  // Filter festivals
  const filteredFestivals = festivals.filter(event => {
    const matchesSearch = event.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filter === 'all' || event.type === filter;
    return matchesSearch && matchesType;
  });

  // Group by month
  const groupedByMonth = filteredFestivals.reduce((acc, event) => {
    const month = new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    if (!acc[month]) acc[month] = [];
    acc[month].push(event);
    return acc;
  }, {});

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <CalendarDays className="w-6 h-6 text-purple-600 mr-2" />
          <h2 className="text-2xl font-bold text-gray-800">Festival & Campaign Calendar</h2>
        </div>
        <span className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full font-semibold">
          {filteredFestivals.length} Events
        </span>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            data-testid="festival-search-input"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            data-testid="filter-all-btn"
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('festival')}
            data-testid="filter-festival-btn"
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              filter === 'festival'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Festivals
          </button>
          <button
            onClick={() => setFilter('campaign')}
            data-testid="filter-campaign-btn"
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              filter === 'campaign'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Campaigns
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-6 max-h-96 overflow-y-auto">
        {Object.entries(groupedByMonth).map(([month, events]) => (
          <div key={month}>
            <h3 className="text-lg font-bold text-gray-700 mb-3 sticky top-0 bg-white py-2 border-b border-gray-200">
              {month}
            </h3>
            <div className="space-y-2">
              {events.map((event, idx) => (
                <div
                  key={idx}
                  data-testid={`event-card-${idx}`}
                  className={`p-4 rounded-lg border-l-4 ${
                    event.type === 'festival'
                      ? 'bg-red-50 border-red-500'
                      : 'bg-orange-50 border-orange-500'
                  } hover:shadow-md transition-shadow`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">{event.name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(event.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        event.type === 'festival'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {event.type === 'festival' ? '🎉 Festival' : '🎯 Campaign'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filteredFestivals.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No events found</p>
        </div>
      )}
    </div>
  );
};

export default FestivalCalendar;