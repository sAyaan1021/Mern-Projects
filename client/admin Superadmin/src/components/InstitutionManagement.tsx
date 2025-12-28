import React, { useState, useEffect } from 'react';
import { Building2, Plus, Search, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import CreateInstitution from './CreateInstitution';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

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
  created_at?: string;
}

export default function InstitutionManagement() {
  const { user } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getInstitutes();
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

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const filteredInstitutions = institutions.filter(inst =>
    inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateSuccess = () => {
    fetchInstitutions();
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-gray-900">Institution Management</h2>
              <p className="text-gray-600">Manage educational institutions in your state</p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Institution
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, AISHE code, district, or email..."
            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <CreateInstitution
          onSuccess={handleCreateSuccess}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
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

      {/* Stats */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600">Total Institutions</p>
                <p className="text-gray-900">{institutions.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600">Search Results</p>
                <p className="text-gray-900">{filteredInstitutions.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600">Active Institutions</p>
                <p className="text-gray-900">
                  {institutions.filter(inst => inst.is_active !== false).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Institutions List */}
      {!isLoading && !error && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <h3 className="text-gray-900 mb-4">Institutions ({filteredInstitutions.length})</h3>
            
            {filteredInstitutions.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No institutions found.</p>
                {searchTerm ? (
                  <p className="text-gray-500 mt-2">Try adjusting your search criteria.</p>
                ) : (
                  <p className="text-gray-500 mt-2">Create your first institution to get started.</p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Institution Name</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Code</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Type</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Email</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">District</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">State</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Students</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Created</th>
                      <th className="px-4 py-3 text-left text-gray-700 border-b">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInstitutions.map((institution) => (
                      <tr key={institution.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-900">{institution.name}</td>
                        <td className="px-4 py-3 text-gray-700">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                            {institution.code}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs ${
                            institution.institute_type === 'College' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {institution.institute_type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{institution.email}</td>
                        <td className="px-4 py-3 text-gray-700">{institution.district}</td>
                        <td className="px-4 py-3 text-gray-700">{institution.state || user?.state || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-700">{institution.total_students.toLocaleString()}</td>
                        <td className="px-4 py-3 text-gray-600">
                          {institution.created_at ? new Date(institution.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={async () => {
                                try {
                                  const details = await apiService.getInstituteById(institution.id);
                                  alert(`Institution: ${details.name}\nStudents: ${details.total_students}\nDistrict: ${details.district}`);
                                } catch (err: any) {
                                  alert(err.message || 'Failed to load details');
                                }
                              }}
                              className="text-blue-600 hover:text-blue-700"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(institution.id)}
                              className="text-red-600 hover:text-red-700"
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}
