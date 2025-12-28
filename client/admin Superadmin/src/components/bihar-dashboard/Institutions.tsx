import { useState, useEffect } from 'react';
import { Building2, Plus, Search, Filter, Eye, Edit, Mail, Trash2 } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { CreateInstitutionModal } from './CreateInstitutionModal';
import { apiService } from '../../services/api';
import { useStateDistricts } from '../../hooks/useLocations';

interface InstitutionsProps {
  selectedState: string;
}

interface Institution {
  id: number;
  name: string;
  code: string;
  district: string;
  institute_type: string;
  email: string;
  phone?: string;
  total_students: number;
  active_students: number;
  address?: string;
  pincode?: string;
  state?: string;
  affiliation_number?: string;
  establishment_year?: number;
  is_active?: boolean;
}

export function Institutions({ selectedState }: InstitutionsProps) {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all',
    district: 'all',
  });
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 20;

  // Get districts from API for the state
  const { districts: availableDistricts } = useStateDistricts(selectedState);

  useEffect(() => {
    fetchInstitutions();
  }, [filters, currentPage]);

  const fetchInstitutions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const params: any = {
        skip: currentPage * pageSize,
        limit: pageSize,
      };
      
      if (filters.type !== 'all') {
        params.institute_type = filters.type;
      }
      
      if (filters.district !== 'all') {
        params.district = filters.district;
      }

      const data = await apiService.getInstitutes(params);
      setInstitutions(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load institutions');
      console.error('Institutions API error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this institution? This will deactivate it.')) {
      try {
        await apiService.deleteInstitute(id);
        fetchInstitutions();
      } catch (err: any) {
        alert(err.message || 'Failed to delete institution');
      }
    }
  };

  const handleViewDetails = async (id: number) => {
    try {
      const details = await apiService.getInstituteById(id);
      alert(`Institution: ${details.name}\nStudents: ${details.total_students}\nDistrict: ${details.district}\nType: ${details.institute_type}`);
    } catch (err: any) {
      alert(err.message || 'Failed to load details');
    }
  };

  const filteredInstitutions = institutions.filter(inst =>
    inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">Institution Management - {selectedState}</h2>
          <p className="text-sm text-gray-600">Manage educational institutions in your state</p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading institutions...</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-semibold">Error loading institutions</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Key Metrics */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            title="Total Institutions"
            value={institutions.length.toLocaleString()}
            icon={Building2}
            subtitle="In your state"
            iconColor="blue"
          />
          <MetricCard
            title="Search Results"
            value={filteredInstitutions.length}
            icon={Search}
            subtitle="Matching your filters"
            iconColor="green"
          />
          <MetricCard
            title="Active Institutions"
            value={institutions.filter(inst => inst.is_active !== false).length}
            icon={Plus}
            iconColor="purple"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        {/* Header with Search and Create Button */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-semibold text-gray-900">Institutions List</h3>
              <p className="text-sm text-gray-600">View and manage all educational institutions</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Institution
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, code, district, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="School">School</option>
                <option value="College">College</option>
              </select>
              <select
                value={filters.district}
                onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Districts</option>
                {availableDistricts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Institutions Table */}
        {!isLoading && !error && (
          <>
            {filteredInstitutions.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          Institution Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          Code
                        </th>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          District
                        </th>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          Contact Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          Students
                        </th>
                        <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredInstitutions.map((institution) => (
                        <tr key={institution.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <Building2 className="w-5 h-5 text-blue-600" />
                              </div>
                              <div className="text-sm font-medium text-gray-900">
                                {institution.name}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                              {institution.code}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            {institution.district}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              institution.institute_type === 'School'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-purple-100 text-purple-700'
                            }`}>
                              {institution.institute_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2 text-sm text-gray-700">
                              <Mail className="w-4 h-4 text-gray-400" />
                              {institution.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                            {institution.total_students.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewDetails(institution.id)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(institution.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Showing {filteredInstitutions.length} of {institutions.length} institutions
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                      disabled={currentPage === 0}
                      className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1 text-sm text-gray-700">
                      Page {currentPage + 1}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => prev + 1)}
                      disabled={filteredInstitutions.length < pageSize}
                      className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            ) : (
          <div className="p-12 text-center">
            <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No institutions found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery
                ? 'Try adjusting your search or filters'
                : 'Get started by creating your first institution'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Institution
              </button>
            )}
          </div>
            )}
          </>
        )}
      </div>

      {/* Create Institution Modal */}
      <CreateInstitutionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedState={selectedState}
        onSuccess={() => {
          setIsModalOpen(false);
          fetchInstitutions();
        }}
      />
    </div>
  );
}