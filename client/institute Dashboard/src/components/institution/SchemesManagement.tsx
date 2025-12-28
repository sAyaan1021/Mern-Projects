import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Users, Calendar, DollarSign, CheckCircle, XCircle, Eye, Loader2, AlertCircle } from 'lucide-react';
import { getMyStateSchemes } from '../../services/schemesService';
import { useAuth } from '../../contexts/AuthContext';

// Removed mock data - using real API data

export function SchemesManagement() {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState<any | null>(null);

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = { limit: 100 };
      if (categoryFilter !== 'All Categories') {
        params.category = categoryFilter.toLowerCase();
      }
      if (statusFilter === 'Active') {
        params.is_active = true;
      } else if (statusFilter === 'Inactive') {
        params.is_active = false;
      }
      if (searchQuery) {
        params.search = searchQuery;
      }
      const data = await getMyStateSchemes(params);
      setSchemes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch schemes');
      console.error('Error fetching schemes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchSchemes();
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, categoryFilter, statusFilter]);

  const filteredSchemes = schemes.filter(scheme => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      scheme.name?.toLowerCase().includes(query) ||
      scheme.description?.toLowerCase().includes(query) ||
      scheme.id?.toString().includes(query)
    );
  });

  const viewApplicants = (scheme: any) => {
    setSelectedScheme(scheme);
    setShowApplicantsModal(true);
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Schemes Management</h1>
          <p className="text-gray-600">View available beneficiary schemes (state and national level)</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Schemes</p>
            <DollarSign size={20} className="text-blue-600" />
          </div>
          <p className="text-2xl font-semibold text-gray-800">{schemes.length}</p>
          <p className="text-xs text-gray-500 mt-1">Available schemes</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Active Schemes</p>
            <CheckCircle size={20} className="text-green-600" />
          </div>
          <p className="text-2xl font-semibold text-gray-800">
            {schemes.filter(s => s.is_active !== false).length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Currently active</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Featured Schemes</p>
            <Calendar size={20} className="text-orange-600" />
          </div>
          <p className="text-2xl font-semibold text-gray-800">
            {schemes.filter(s => s.is_featured).length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Featured programs</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by scheme name, ID, or description..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>All Categories</option>
            <option>Merit-based</option>
            <option>Merit-cum-Means</option>
            <option>Reserved Category</option>
            <option>Research-based</option>
            <option>Sports</option>
          </select>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
      </div>

      {/* Schemes Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-blue-500" size={32} />
          </div>
        ) : filteredSchemes.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No schemes found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Scheme ID</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Scheme Name</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Level</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">State</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSchemes.map((scheme) => (
                  <tr key={scheme.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900">{scheme.id}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{scheme.name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {scheme.description ? (scheme.description.length > 60 ? scheme.description.substring(0, 60) + '...' : scheme.description) : 'No description'}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        scheme.level === 'national' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {scheme.level || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                        {scheme.category || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{scheme.state || 'National'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        scheme.is_active !== false 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {scheme.is_active !== false ? 'Active' : 'Inactive'}
                        {scheme.is_featured && ' ⭐'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => viewApplicants(scheme)}
                          className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 active:bg-blue-200 active:scale-95 transition"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scheme Details Modal */}
      {showApplicantsModal && selectedScheme && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-gray-800">{selectedScheme.name}</h2>
              <button 
                onClick={() => {
                  setShowApplicantsModal(false);
                  setSelectedScheme(null);
                }} 
                className="p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                <p className="text-sm text-gray-600">{selectedScheme.description || 'No description available'}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Level</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.level || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">State</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.state || 'National'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Category</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.category || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Status</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.is_active !== false ? 'Active' : 'Inactive'}</p>
                </div>
              </div>

              {selectedScheme.eligibility_criteria && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Eligibility Criteria</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.eligibility_criteria}</p>
                </div>
              )}

              {selectedScheme.benefits && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Benefits</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.benefits}</p>
                </div>
              )}

              {selectedScheme.application_process && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Application Process</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.application_process}</p>
                </div>
              )}

              {selectedScheme.contact_information && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Contact Information</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.contact_information}</p>
                </div>
              )}

              {selectedScheme.website_url && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Website</h3>
                  <a href={selectedScheme.website_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                    {selectedScheme.website_url}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scheme Details Modal */}
      {showApplicantsModal && selectedScheme && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-gray-800">{selectedScheme.name}</h2>
              <button 
                onClick={() => {
                  setShowApplicantsModal(false);
                  setSelectedScheme(null);
                }} 
                className="p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                <p className="text-sm text-gray-600">{selectedScheme.description || 'No description available'}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Level</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.level || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">State</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.state || 'National'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Category</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.category || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Status</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.is_active !== false ? 'Active' : 'Inactive'}</p>
                </div>
              </div>

              {selectedScheme.eligibility_criteria && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Eligibility Criteria</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.eligibility_criteria}</p>
                </div>
              )}

              {selectedScheme.benefits && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Benefits</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.benefits}</p>
                </div>
              )}

              {selectedScheme.application_process && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Application Process</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.application_process}</p>
                </div>
              )}

              {selectedScheme.contact_information && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Contact Information</h3>
                  <p className="text-sm text-gray-600">{selectedScheme.contact_information}</p>
                </div>
              )}

              {selectedScheme.website_url && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Website</h3>
                  <a href={selectedScheme.website_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                    {selectedScheme.website_url}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
