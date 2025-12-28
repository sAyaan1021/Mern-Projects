import { useState, useEffect } from 'react';
import { StateData } from '../App';
import { Download, BarChart3, Filter, Users, School, BookOpen } from 'lucide-react';
import StateAnalytics from './StateAnalytics';
import StateComparison from './StateComparison';
import IndiaMap from './IndiaMap';
import * as XLSX from 'xlsx';

interface AnalyticsMapProps {
  canExport?: boolean;
}

export default function AnalyticsMap({ canExport = true }: AnalyticsMapProps) {
  const [states, setStates] = useState<StateData[]>([]);
  const [selectedState, setSelectedState] = useState<StateData | null>(null);
  const [stateFilter, setStateFilter] = useState('');
  const [compareMode, setCompareMode] = useState(false);
  const [selectedStates, setSelectedStates] = useState<StateData[]>([]);
  const [viewMode, setViewMode] = useState<'map' | 'analytics' | 'compare'>('map');

  useEffect(() => {
    loadStates();
  }, []);

  const loadStates = () => {
    const statesData = localStorage.getItem('statesData');
    if (statesData) {
      setStates(JSON.parse(statesData));
    }
  };

  const filteredStates = stateFilter 
    ? states.filter(state => state.name === stateFilter)
    : states;

  const handleStateClick = (state: StateData) => {
    if (compareMode) {
      if (selectedStates.find(s => s.id === state.id)) {
        setSelectedStates(selectedStates.filter(s => s.id !== state.id));
      } else if (selectedStates.length < 3) {
        setSelectedStates([...selectedStates, state]);
      }
    } else {
      setSelectedState(state);
      setViewMode('analytics');
    }
  };

  const handleExportCSV = () => {
    let dataToExport: any[] = [];
    
    if (selectedState) {
      // Export single state data
      dataToExport = [{
        'State Name': selectedState.name,
        'State Code': selectedState.code,
        'Total Institutions': selectedState.totalSchools,
        'Total Students': selectedState.totalStudents,
        'Literacy Rate': selectedState.literacyRate + '%',
        'ASER Score': (selectedState.aserScore || 75) + '%',
        'GER': (selectedState.ger || 92) + '%',
      }];
    } else {
      // Export all states data
      dataToExport = states.map(s => ({
        'State Name': s.name,
        'State Code': s.code,
        'Total Institutions': s.totalSchools,
        'Total Students': s.totalStudents,
        'Literacy Rate': s.literacyRate + '%',
        'ASER Score': (s.aserScore || 75) + '%',
        'GER': (s.ger || 92) + '%',
      }));
    }

    // Create workbook and worksheet
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Analytics');

    // Export as CSV
    XLSX.writeFile(wb, `education-analytics-${selectedState?.name || 'all'}-${new Date().toISOString().split('T')[0]}.csv`, { bookType: 'csv' });
  };

  const toggleCompareMode = () => {
    const newCompareMode = !compareMode;
    setCompareMode(newCompareMode);
    setSelectedStates([]);
    if (newCompareMode) {
      setViewMode('map');
      setSelectedState(null);
    }
  };

  const handleCompare = () => {
    if (selectedStates.length >= 2) {
      setViewMode('compare');
    }
  };

  // Calculate summary statistics
  const totalInstitutions = states.reduce((sum, state) => sum + state.totalSchools, 0);
  const totalStudents = states.reduce((sum, state) => sum + state.totalStudents, 0);
  const averageLiteracyRate = states.length > 0 
    ? (states.reduce((sum, state) => sum + state.literacyRate, 0) / states.length).toFixed(2)
    : '0';

  return (
    <div className="space-y-6">
      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-gray-600">Average Literacy Rate</p>
              <p className="text-2xl text-gray-900">{averageLiteracyRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <School className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-gray-600">Total Institutions</p>
              <p className="text-2xl text-gray-900">{totalInstitutions.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-gray-600">Total Students</p>
              <p className="text-2xl text-gray-900">{totalStudents.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* State Filter */}
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All States</option>
                {states.map((state) => (
                  <option key={state.id} value={state.name}>{state.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* View Mode Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setViewMode('map');
                setCompareMode(false);
                setSelectedStates([]);
              }}
              className={`px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'map' && !compareMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Map View
            </button>
            <button
              onClick={toggleCompareMode}
              className={`px-4 py-2 rounded-lg transition-colors ${
                compareMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Compare States {selectedStates.length > 0 && `(${selectedStates.length})`}
            </button>
            {compareMode && selectedStates.length >= 2 && (
              <button
                onClick={handleCompare}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Compare Now
              </button>
            )}
          </div>

          {/* Export Button */}
          {canExport && (
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-5 h-5" />
              Export Analytics
            </button>
          )}
        </div>

        {compareMode && (
          <p className="text-gray-600 mt-4">
            Select 2-3 states from the map to compare. Currently selected: {selectedStates.length}/3
          </p>
        )}
      </div>

      {/* Main Content */}
      {viewMode === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* India Map */}
          <div className="lg:col-span-2">
            <IndiaMap
              states={filteredStates}
              onStateClick={handleStateClick}
              selectedState={selectedState}
              compareMode={compareMode}
              selectedStates={selectedStates}
            />
          </div>

          {/* States List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-gray-900 mb-4">States List</h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredStates.map((state) => (
                <button
                  key={state.id}
                  onClick={() => handleStateClick(state)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedState?.id === state.id
                      ? 'bg-blue-50 border-blue-600'
                      : selectedStates.find(s => s.id === state.id)
                      ? 'bg-green-50 border-green-600'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-900">{state.name}</span>
                    <span className="text-gray-600">{state.literacyRate}%</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Literacy Rate Legend */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <p className="text-gray-700 mb-3">Literacy Rate Legend:</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#10b981]" />
                  <span className="text-gray-600">≥80%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#3b82f6]" />
                  <span className="text-gray-600">70–79%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#f59e0b]" />
                  <span className="text-gray-600">60–69%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#ef4444]" />
                  <span className="text-gray-600">{'<'}60%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'analytics' && selectedState && (
        <StateAnalytics
          state={selectedState}
          onBack={() => {
            setSelectedState(null);
            setViewMode('map');
          }}
        />
      )}

      {viewMode === 'compare' && selectedStates.length >= 2 && (
        <StateComparison
          states={selectedStates}
          onBack={() => {
            setViewMode('map');
            setCompareMode(true);
          }}
        />
      )}
    </div>
  );
}