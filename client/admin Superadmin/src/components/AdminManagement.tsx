import { useState, useEffect } from 'react';
import { Users, Edit2, Trash2, Check, X, Shield, UserPlus, ArrowUpDown, Search, Filter, Loader2, AlertCircle } from 'lucide-react';
import CreateAdmin from './CreateAdmin';
import { apiService } from '../services/api';
import { useStatesSimple } from '../hooks/useLocations';

interface Admin {
  id: number;
  admin_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  designation?: string;
  state: string;
  district: string;
  is_super_admin: boolean;
  user_id: string;
  total_institutes_managed: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export default function AdminManagement() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [editingAdmin, setEditingAdmin] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<Admin>>({});
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [sortField, setSortField] = useState<'name' | 'email' | 'state' | 'created_at'>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Filtering states
  const [searchTerm, setSearchTerm] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('');

  const { states } = useStatesSimple();

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const params: any = { skip: 0, limit: 1000 };
      if (stateFilter) params.state = stateFilter;
      if (activeFilter === 'active') params.is_active = true;
      if (activeFilter === 'inactive') params.is_active = false;
      
      const data = await apiService.getAllAdmins(params);
      setAdmins(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to load admins');
      console.error('Failed to load admins:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (admin: Admin) => {
    setEditingAdmin(admin.id);
    setEditData({
      first_name: admin.first_name,
      last_name: admin.last_name,
      email: admin.email,
      phone: admin.phone,
      designation: admin.designation,
      state: admin.state,
      district: admin.district,
      is_active: admin.is_active,
    });
  };

  const handleSave = async (adminId: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiService.updateAdmin(adminId, editData);
      await loadAdmins();
      setEditingAdmin(null);
      setEditData({});
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to update admin');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (adminId: number) => {
    if (!window.confirm('Are you sure you want to deactivate this admin account? This will deactivate both the admin and associated user account.')) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      await apiService.deleteAdmin(adminId);
      await loadAdmins();
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to delete admin');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (field: 'name' | 'email' | 'state' | 'created_at') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Apply filters and sorting
  const filteredAndSortedAdmins = admins
    .filter(admin => {
      // Search filter
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const fullName = `${admin.first_name} ${admin.last_name}`.toLowerCase();
        const matchesSearch = 
          fullName.includes(search) ||
          admin.email.toLowerCase().includes(search) ||
          admin.admin_id.toLowerCase().includes(search) ||
          (admin.state && admin.state.toLowerCase().includes(search)) ||
          (admin.district && admin.district.toLowerCase().includes(search));
        if (!matchesSearch) return false;
      }

      // State filter (already applied in API call, but keep for client-side filtering if needed)
      if (stateFilter && admin.state !== stateFilter) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      let aVal: any;
      let bVal: any;

      if (sortField === 'name') {
        aVal = `${a.first_name} ${a.last_name}`.toLowerCase();
        bVal = `${b.first_name} ${b.last_name}`.toLowerCase();
      } else if (sortField === 'created_at') {
        aVal = a.created_at ? new Date(a.created_at).getTime() : 0;
        bVal = b.created_at ? new Date(b.created_at).getTime() : 0;
      } else {
        aVal = a[sortField] || '';
        bVal = b[sortField] || '';
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

  const handleAdminCreated = async () => {
    await loadAdmins();
    setShowCreateAdmin(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-white" />
              <div>
                <h2 className="text-white">Admin Management</h2>
                <p className="text-blue-100">Manage admin accounts and permissions</p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateAdmin(!showCreateAdmin)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <UserPlus className="w-5 h-5" />
              Create Admin
            </button>
          </div>
        </div>

        <div className="p-6">
          {showCreateAdmin && (
            <div className="mb-6 p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-gray-900 mb-4">Create New Admin</h3>
              <CreateAdmin onAdminCreated={handleAdminCreated} />
            </div>
          )}

          {/* Filters */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or state..."
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* State Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  // Reload admins with new filter
                  setTimeout(() => loadAdmins(), 100);
                }}
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All States</option>
                {states.map(state => (
                  <option key={state.name} value={state.name}>{state.name}</option>
                ))}
              </select>
            </div>

            {/* Active Status Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={activeFilter}
                onChange={(e) => {
                  setActiveFilter(e.target.value);
                  setTimeout(() => loadAdmins(), 100);
                }}
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Results count */}
          <div className="mb-4 flex items-center justify-between">
            <p className="text-gray-600">
              Showing {filteredAndSortedAdmins.length} of {admins.length} admins
            </p>
            {(searchTerm || stateFilter || activeFilter) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStateFilter('');
                  setActiveFilter('');
                  loadAdmins();
                }}
                className="text-blue-600 hover:text-blue-700"
              >
                Clear Filters
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading admins...</p>
            </div>
          ) : admins.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No admin accounts created yet.</p>
              <p className="text-gray-500 mt-2">Create your first admin account to get started.</p>
            </div>
          ) : filteredAndSortedAdmins.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No admins match your filters.</p>
              <p className="text-gray-500 mt-2">Try adjusting your search criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <button
                        onClick={() => handleSort('name')}
                        className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                      >
                        Name
                        <ArrowUpDown className="w-4 h-4" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <button
                        onClick={() => handleSort('email')}
                        className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                      >
                        Email
                        <ArrowUpDown className="w-4 h-4" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-left text-gray-700">Admin ID</th>
                    <th className="px-4 py-3 text-left">
                      <button
                        onClick={() => handleSort('state')}
                        className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                      >
                        State
                        <ArrowUpDown className="w-4 h-4" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-left text-gray-700">District</th>
                    <th className="px-4 py-3 text-left">
                      <button
                        onClick={() => handleSort('created_at')}
                        className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
                      >
                        Created
                        <ArrowUpDown className="w-4 h-4" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-left text-gray-700">Status</th>
                    <th className="px-4 py-3 text-right text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAndSortedAdmins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">
                        {editingAdmin === admin.id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editData.first_name || ''}
                              onChange={(e) => setEditData({ ...editData, first_name: e.target.value })}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="First Name"
                            />
                            <input
                              type="text"
                              value={editData.last_name || ''}
                              onChange={(e) => setEditData({ ...editData, last_name: e.target.value })}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="Last Name"
                            />
                          </div>
                        ) : (
                          `${admin.first_name} ${admin.last_name}`
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {editingAdmin === admin.id ? (
                          <input
                            type="email"
                            value={editData.email || ''}
                            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        ) : (
                          admin.email
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-sm font-mono">
                        {admin.admin_id}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {editingAdmin === admin.id ? (
                          <input
                            type="text"
                            value={editData.state || ''}
                            onChange={(e) => setEditData({ ...editData, state: e.target.value })}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        ) : (
                          admin.state || '-'
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {editingAdmin === admin.id ? (
                          <input
                            type="text"
                            value={editData.district || ''}
                            onChange={(e) => setEditData({ ...editData, district: e.target.value })}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        ) : (
                          admin.district || '-'
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {admin.created_at ? new Date(admin.created_at).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-4 py-3">
                        {editingAdmin === admin.id ? (
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={editData.is_active ?? true}
                              onChange={(e) => setEditData({ ...editData, is_active: e.target.checked })}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                            />
                            <span className="text-gray-700">Active</span>
                          </label>
                        ) : (
                          <span className={`px-2 py-1 rounded text-xs ${
                            admin.is_active 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {admin.is_active ? 'Active' : 'Inactive'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          {editingAdmin === admin.id ? (
                            <>
                              <button
                                onClick={() => handleSave(admin.id)}
                                disabled={isLoading}
                                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                title="Save"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setEditingAdmin(null);
                                  setEditData({});
                                }}
                                className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleEdit(admin)}
                                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(admin.id)}
                                disabled={isLoading}
                                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                                title="Deactivate"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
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
    </div>
  );
}
