import { useState } from 'react';
import { MetricCard } from './MetricCard';
import { ChhattisgarhDistrictMap } from './ChhattisgarhMap';
import { MapPin, Users, School, TrendingUp, Search, Download, ArrowLeft } from 'lucide-react';

interface DistrictData {
  id: string;
  name: string;
  totalStudents: number;
  literacyRate: number;
  totalSchools: number;
}

interface AnalyticsMapProps {
  region?: string;
}

export function AnalyticsMap({ region = 'Chhattisgarh' }: AnalyticsMapProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  // All districts in Chhattisgarh (33 districts)
  const districtsData: DistrictData[] = [
    { id: 'CG-01', name: 'Raipur', totalStudents: 245000, literacyRate: 82.5, totalSchools: 456 },
    { id: 'CG-02', name: 'Bilaspur', totalStudents: 198000, literacyRate: 79.8, totalSchools: 389 },
    { id: 'CG-03', name: 'Durg', totalStudents: 187000, literacyRate: 78.2, totalSchools: 367 },
    { id: 'CG-04', name: 'Korba', totalStudents: 156000, literacyRate: 75.6, totalSchools: 298 },
    { id: 'CG-05', name: 'Rajnandgaon', totalStudents: 142000, literacyRate: 76.9, totalSchools: 278 },
    { id: 'CG-06', name: 'Raigarh', totalStudents: 128000, literacyRate: 73.2, totalSchools: 245 },
    { id: 'CG-07', name: 'Janjgir-Champa', totalStudents: 118000, literacyRate: 74.8, totalSchools: 234 },
    { id: 'CG-08', name: 'Bastar', totalStudents: 95000, literacyRate: 69.5, totalSchools: 198 },
    { id: 'CG-09', name: 'Dantewada', totalStudents: 78000, literacyRate: 67.2, totalSchools: 167 },
    { id: 'CG-10', name: 'Mahasamund', totalStudents: 89000, literacyRate: 71.8, totalSchools: 189 },
    { id: 'CG-11', name: 'Jashpur', totalStudents: 72000, literacyRate: 70.5, totalSchools: 156 },
    { id: 'CG-12', name: 'Surguja', totalStudents: 98000, literacyRate: 72.4, totalSchools: 205 },
    { id: 'CG-13', name: 'Balrampur', totalStudents: 65000, literacyRate: 68.9, totalSchools: 142 },
    { id: 'CG-14', name: 'Surajpur', totalStudents: 71000, literacyRate: 69.7, totalSchools: 156 },
    { id: 'CG-15', name: 'Korea', totalStudents: 58000, literacyRate: 67.8, totalSchools: 128 },
    { id: 'CG-16', name: 'Janjgir', totalStudents: 92000, literacyRate: 73.5, totalSchools: 198 },
    { id: 'CG-17', name: 'Baloda Bazar', totalStudents: 105000, literacyRate: 75.2, totalSchools: 223 },
    { id: 'CG-18', name: 'Bemetara', totalStudents: 88000, literacyRate: 72.8, totalSchools: 189 },
    { id: 'CG-19', name: 'Kabirdham', totalStudents: 95000, literacyRate: 71.5, totalSchools: 201 },
    { id: 'CG-20', name: 'Mungeli', totalStudents: 78000, literacyRate: 70.9, totalSchools: 167 },
    { id: 'CG-21', name: 'Balod', totalStudents: 82000, literacyRate: 72.1, totalSchools: 178 },
    { id: 'CG-22', name: 'Bemetara', totalStudents: 76000, literacyRate: 71.3, totalSchools: 165 },
    { id: 'CG-23', name: 'Dhamtari', totalStudents: 98000, literacyRate: 74.6, totalSchools: 209 },
    { id: 'CG-24', name: 'Gariaband', totalStudents: 68000, literacyRate: 69.2, totalSchools: 148 },
    { id: 'CG-25', name: 'Kanker', totalStudents: 85000, literacyRate: 70.8, totalSchools: 183 },
    { id: 'CG-26', name: 'Kondagaon', totalStudents: 72000, literacyRate: 68.5, totalSchools: 159 },
    { id: 'CG-27', name: 'Narayanpur', totalStudents: 42000, literacyRate: 65.3, totalSchools: 98 },
    { id: 'CG-28', name: 'Bijapur', totalStudents: 38000, literacyRate: 64.8, totalSchools: 87 },
    { id: 'CG-29', name: 'Sukma', totalStudents: 45000, literacyRate: 66.1, totalSchools: 102 },
    { id: 'CG-30', name: 'Rajnandgaon', totalStudents: 125000, literacyRate: 76.4, totalSchools: 267 },
    { id: 'CG-31', name: 'Kawardha', totalStudents: 79000, literacyRate: 71.2, totalSchools: 171 },
    { id: 'CG-32', name: 'Balrampur-Ramanujganj', totalStudents: 63000, literacyRate: 68.3, totalSchools: 138 },
    { id: 'CG-33', name: 'Gaurela-Pendra-Marwahi', totalStudents: 55000, literacyRate: 67.5, totalSchools: 122 },
  ];

  // Calculate state-level metrics
  const totalDistricts = districtsData.length;
  const totalSchools = districtsData.reduce((sum, d) => sum + d.totalSchools, 0);
  const totalStudents = districtsData.reduce((sum, d) => sum + d.totalStudents, 0);
  const avgLiteracyRate = (districtsData.reduce((sum, d) => sum + d.literacyRate, 0) / totalDistricts).toFixed(1);

  const stateMetrics = [
    { title: 'Total Districts', value: totalDistricts.toString(), icon: MapPin },
    { title: 'Total Schools', value: totalSchools.toLocaleString(), icon: School },
    { title: 'Total Students', value: totalStudents.toLocaleString(), icon: Users },
    { title: 'Avg. Literacy Rate', value: `${avgLiteracyRate}%`, icon: TrendingUp },
  ];

  const getColorForLiteracy = (rate: number) => {
    if (rate >= 80) return '#1e40af';
    if (rate >= 75) return '#3b82f6';
    if (rate >= 70) return '#60a5fa';
    return '#93c5fd';
  };

  const filteredDistricts = districtsData.filter(district =>
    district.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDistrictClick = (district: DistrictData) => {
    setSelectedDistrict(district);
  };

  const handleMapDistrictClick = (districtName: string) => {
    const district = districtsData.find(d => d.name === districtName);
    if (district) {
      setSelectedDistrict(district);
    }
  };

  const handleBackToMap = () => {
    setSelectedDistrict(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Analytics & Map View - {region}</h2>
        <p className="text-gray-600">District-wise geographical visualization and insights</p>
      </div>

      {/* State Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stateMetrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Map and Controls */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            {selectedDistrict && (
              <button
                onClick={handleBackToMap}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Map
              </button>
            )}
            <h3 className="text-gray-900">
              {selectedDistrict ? `${selectedDistrict.name} District - Detailed View` : `${region} - District Map`}
            </h3>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Map View
            </button>
            <button className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Compare Districts
            </button>
            <button className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {!selectedDistrict ? (
          /* District Map View */
          <div className="bg-gradient-to-br from-blue-50 to-white rounded-lg p-8 mb-6 border border-blue-100">
            <div className="relative flex items-start justify-center gap-8">
              {/* Map Legend */}
              <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200 z-10 self-start">
                <p className="text-xs text-gray-600 mb-2">Map Guide</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3b82f6' }}></div>
                    <span className="text-xs text-gray-700">District</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#1e40af' }}></div>
                    <span className="text-xs text-gray-700">Hover/Selected</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-200">
                    Click on any district to view details
                  </p>
                </div>
              </div>

              {/* Interactive Chhattisgarh Map */}
              <div className="relative flex-1 flex justify-center">
                <ChhattisgarhDistrictMap 
                  state="Chhattisgarh"
                  onDistrictClick={handleMapDistrictClick}
                  selectedDistrict={hoveredRegion}
                />
              </div>

              {/* District List for Quick Access */}
              <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200 max-h-96 overflow-y-auto self-start">
                <p className="text-xs text-gray-600 mb-3">Quick Access</p>
                <div className="space-y-1 max-w-[200px]">
                  {districtsData.slice(0, 10).map((district) => (
                    <button
                      key={district.id}
                      onClick={() => handleDistrictClick(district)}
                      onMouseEnter={() => setHoveredRegion(district.name)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors text-xs text-gray-700 hover:text-blue-600 flex items-center justify-between"
                    >
                      <span>{district.name}</span>
                      <span className="text-xs text-gray-500">{district.literacyRate}%</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <p className="text-center text-xs text-gray-400 mt-4">
              Hover over districts on the map or use quick access panel. Click to view detailed analytics.
            </p>
          </div>
        ) : (
          /* Selected District Analytics */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <p className="text-sm text-gray-600">Total Students</p>
                </div>
                <p className="text-gray-900">{selectedDistrict.totalStudents.toLocaleString()}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-6 border border-green-100">
                <div className="flex items-center gap-3 mb-2">
                  <School className="w-5 h-5 text-green-600" />
                  <p className="text-sm text-gray-600">Total Schools</p>
                </div>
                <p className="text-gray-900">{selectedDistrict.totalSchools.toLocaleString()}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-6 border border-purple-100">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  <p className="text-sm text-gray-600">Literacy Rate</p>
                </div>
                <p className="text-gray-900">{selectedDistrict.literacyRate}%</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-white rounded-lg p-8 border border-blue-100">
              <h4 className="text-gray-900 mb-4">District Performance Overview</h4>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Enrollment Rate</span>
                    <span className="text-sm text-gray-900">94.2%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '94.2%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Infrastructure Quality</span>
                    <span className="text-sm text-gray-900">87.5%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '87.5%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Teacher-Student Ratio</span>
                    <span className="text-sm text-gray-900">82.3%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '82.3%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Districts Table */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-gray-900">Districts List</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search districts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm text-gray-600">District Name</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Total Students</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Total Schools</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Literacy Rate</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDistricts.map((district) => (
                <tr key={district.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4 text-sm text-gray-900">{district.name}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{district.totalStudents.toLocaleString()}</td>
                  <td className="py-4 px-4 text-sm text-gray-700">{district.totalSchools.toLocaleString()}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 max-w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${district.literacyRate}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-700">{district.literacyRate}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      onClick={() => handleDistrictClick(district)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredDistricts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No districts found</p>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-600">
            Showing {filteredDistricts.length} of {districtsData.length} districts
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Previous
            </button>
            <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">
              1
            </button>
            <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
