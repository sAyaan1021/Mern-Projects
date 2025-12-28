import { useState } from 'react';
import { Map as MapIcon, BarChart3, Download, Search, ArrowLeft } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { DistrictMap } from './DistrictMap';
import { DistrictAnalytics } from './DistrictAnalytics';

export function AnalyticsMap() {
  const [viewMode, setViewMode] = useState<'state' | 'district'>('state');
  const [selectedState] = useState('Bihar');
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const districtData = [
    { name: 'Patna', students: 2500000, literacy: 70.5, schools: 8500, institutions: 245 },
    { name: 'Gaya', students: 1800000, literacy: 63.8, schools: 6200, institutions: 178 },
    { name: 'Muzaffarpur', students: 2100000, literacy: 65.4, schools: 7100, institutions: 205 },
    { name: 'Darbhanga', students: 1900000, literacy: 60.2, schools: 6800, institutions: 192 },
    { name: 'Bhagalpur', students: 1700000, literacy: 62.7, schools: 5900, institutions: 165 },
    { name: 'Nalanda', students: 1600000, literacy: 64.3, schools: 5500, institutions: 158 },
    { name: 'Purnia', students: 1550000, literacy: 59.8, schools: 5300, institutions: 148 },
    { name: 'Begusarai', students: 1450000, literacy: 63.5, schools: 5100, institutions: 142 },
    { name: 'Saharsa', students: 1350000, literacy: 58.9, schools: 4800, institutions: 135 },
    { name: 'Madhubani', students: 1400000, literacy: 58.5, schools: 4900, institutions: 138 },
  ];

  const handleDistrictClick = (districtName: string) => {
    setSelectedDistrict(districtName);
    setViewMode('district');
  };

  const handleBackToState = () => {
    setViewMode('state');
    setSelectedDistrict(null);
  };

  const filteredData = districtData.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // If district is selected, show district analytics
  if (viewMode === 'district' && selectedDistrict) {
    const districtInfo = districtData.find(d => d.name === selectedDistrict);
    return (
      <DistrictAnalytics 
        district={selectedDistrict}
        state={selectedState}
        districtData={districtInfo}
        onBack={handleBackToState}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">{selectedState} - District Map View</h2>
          <p className="text-sm text-gray-600">Click on a district to view detailed analytics</p>
        </div>
      </div>

      {/* Global Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Districts"
          value="38"
          icon={MapIcon}
          subtitle={`In ${selectedState}`}
          iconColor="blue"
        />
        <MetricCard
          title="Total Schools"
          value="125K"
          icon={MapIcon}
          subtitle="All institutions"
          iconColor="green"
        />
        <MetricCard
          title="Total Students"
          value="28M"
          icon={MapIcon}
          subtitle={`In ${selectedState}`}
          iconColor="purple"
        />
        <MetricCard
          title="Avg. Literacy Rate"
          value="61.8%"
          icon={BarChart3}
          subtitle={`${selectedState} average`}
          iconColor="orange"
        />
      </div>

      {/* Map and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900">Interactive District Map</h3>
              <p className="text-sm text-gray-600">
                Click on a district in {selectedState} to view detailed analytics
              </p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Data
              </button>
            </div>
          </div>
        </div>

        {/* Map Component */}
        <div className="p-6 bg-gray-50">
          <DistrictMap
            state={selectedState}
            onDistrictClick={handleDistrictClick}
            selectedDistrict={selectedDistrict}
          />
        </div>

        {/* Legend */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600 mb-3">Literacy Rate Legend:</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-900 rounded"></div>
              <span className="text-sm text-gray-700">70%+</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-700 rounded"></div>
              <span className="text-sm text-gray-700">65-70%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-700">60-65%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-300 rounded"></div>
              <span className="text-sm text-gray-700">Below 60%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900">Districts in {selectedState}</h3>
              <p className="text-sm text-gray-600">Detailed breakdown with key metrics</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                  District Name
                </th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Total Students
                </th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Literacy Rate
                </th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                  Total Schools
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((item, index) => (
                <tr 
                  key={index} 
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => handleDistrictClick(item.name)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {item.students.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${item.literacy}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-700">{item.literacy}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {item.schools.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {filteredData.length} of {districtData.length} results
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled>
              Previous
            </button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm">
              1
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
              2
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}