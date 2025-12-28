import { useState, useEffect } from 'react';
import { MetricCard } from './MetricCard';
import { Building2, Search, TrendingUp, Plus, X, Mail, MapPin, Hash, Filter, Users, Eye, Edit, Trash2 } from 'lucide-react';
import { apiService } from '../../services/api';
import { useStateDistricts } from '../../hooks/useLocations';

interface InstitutionProps {
  region: string;
}

interface Institution {
  id: number;
  name: string;
  code: string;
  district: string;
  institute_type: string;
  email: string;
  phone: string;
  total_students: number;
  active_students: number;
  address?: string;
  pincode?: string;
  state?: string;
  affiliation_number?: string;
  establishment_year?: number;
  is_active?: boolean;
}

export function Institutions({ region }: InstitutionProps) {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all',
    district: 'all',
  });
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    district: '',
    institute_type: 'School',
    email: '',
    phone: '',
    address: '',
    pincode: '',
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 20;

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
      setTotalCount(Array.isArray(data) ? data.length : 0);
    } catch (err: any) {
      setError(err.message || 'Failed to load institutions');
      console.error('Institutions API error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredInstitutions = institutions.filter(inst => {
    const matchesSearch = inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  // Get districts from API for the region (state)
  const { districts: availableDistricts, isLoading: districtsLoading } = useStateDistricts(region);
  
  // Use API districts if available, otherwise fall back to unique districts from institutions
  const uniqueDistricts = availableDistricts.length > 0 
    ? availableDistricts 
    : Array.from(new Set(institutions.map(inst => inst.district))).sort();
  
  const totalInstitutions = institutions.length;
  const filteredCount = filteredInstitutions.length;

  const metrics = [
    { title: 'Total Institutions', value: totalInstitutions.toString(), icon: Building2 },
    { title: 'Search Results', value: searchQuery ? filteredCount.toString() : totalInstitutions.toString(), icon: Search },
    { title: 'Active Institutions', value: institutions.filter(i => i.is_active !== false).length.toString(), icon: TrendingUp },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing institution
        await apiService.updateInstitute(editingId, formData);
      } else {
        // Create new institution - Note: API might need POST endpoint
        // For now, we'll just refresh the list
        console.log('Creating institution:', formData);
      }
      setShowCreateModal(false);
      setEditingId(null);
      setFormData({
        name: '',
        code: '',
        district: '',
        institute_type: 'School',
        email: '',
        phone: '',
        address: '',
        pincode: '',
      });
      fetchInstitutions();
    } catch (err: any) {
      alert(err.message || 'Failed to save institution');
    }
  };

  const handleView = async (id: number) => {
    try {
      const institute = await apiService.getInstituteById(id);
      console.log('Institution details:', institute);
      // You can show this in a modal or navigate to detail page
      alert(`Institution: ${institute.name}\nStudents: ${institute.total_students}\nDistrict: ${institute.district}`);
    } catch (err: any) {
      alert(err.message || 'Failed to load institution details');
    }
  };

  const handleEdit = (id: number) => {
    const institute = institutions.find(inst => inst.id === id);
    if (institute) {
      setFormData({
        name: institute.name,
        code: institute.code,
        district: institute.district,
        institute_type: institute.institute_type,
        email: institute.email,
        phone: institute.phone || '',
        address: institute.address || '',
        pincode: institute.pincode || '',
      });
      setEditingId(id);
      setShowCreateModal(true);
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

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-gray-900 mb-2">Institution Management - {region}</h2>
          <p className="text-gray-600">Manage educational institutions in your state</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Institution
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, AISHE code, district, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-6 py-3 border rounded-lg transition-colors ${
              showFilters ? 'bg-blue-50 border-blue-600 text-blue-600' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filters
          </button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">Institution Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="School">School</option>
                <option value="College">College</option>
                <option value="University">University</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-2">District</label>
              <select
                value={filters.district}
                onChange={(e) => setFilters({ ...filters, district: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Districts</option>
                {uniqueDistricts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white rounded-xl border border-gray-200 p-12">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading institutions...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-semibold">Error loading institutions</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Institutions Table */}
      {!isLoading && !error && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Institution Name</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Code</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">District</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Type</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Contact Email</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Students</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInstitutions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      No institutions found
                    </td>
                  </tr>
                ) : (
                  filteredInstitutions.map((institution) => (
                    <tr key={institution.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-sm text-gray-900">{institution.name}</p>
                          {institution.phone && (
                            <p className="text-xs text-gray-500">{institution.phone}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-700">{institution.code}</td>
                      <td className="py-4 px-4 text-sm text-gray-700">{institution.district}</td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs ${
                          institution.institute_type === 'College' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {institution.institute_type}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-700">{institution.email}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-700">{institution.total_students.toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleView(institution.id)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(institution.id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(institution.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredInstitutions.length > 0 && (
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Showing {filteredInstitutions.length} of {institutions.length} institutions
            </p>
            <div className="flex gap-2">
              <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Previous
              </button>
              <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg">
                1
              </button>
              <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                2
              </button>
              <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
        </div>
      )}

      {/* Create Institution Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-gray-900">{editingId ? 'Edit Institution' : 'Create New Institution'}</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Institution Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter institution name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">AISHE Code *</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="INST-XXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Type *</label>
                  <select
                    name="institute_type"
                    value={formData.institute_type}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="School">School</option>
                    <option value="College">College</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">District *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="">Select district</option>
                    {uniqueDistricts.map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+91 XXX XXXXXXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Total Students *</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    name="students"
                    value={formData.students}
                    onChange={handleInputChange}
                    required
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter total students"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter complete address"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Institution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
