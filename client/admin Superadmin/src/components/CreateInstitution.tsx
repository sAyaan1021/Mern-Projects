import React, { useState } from 'react';
import { Building2, Mail, Lock, Check, X, Hash, MapPin, User } from 'lucide-react';
import { useStateDistricts } from '../hooks/useLocations';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';

interface CreateInstitutionProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateInstitution({ onSuccess, onCancel }: CreateInstitutionProps) {
  const { user } = useAuth();
  const adminState = user?.state || '';
  const { districts, isLoading: districtsLoading } = useStateDistricts(adminState);
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    email: '',
    phone: '',
    district: '',
    institute_type: 'School',
    address: '',
    pincode: '',
    affiliation_number: '',
    establishment_year: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Institution name is required');
      return;
    }

    if (!formData.code.trim()) {
      setError('Institution code is required');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Valid email is required');
      return;
    }

    if (!formData.district.trim()) {
      setError('District is required');
      return;
    }

    if (!formData.username.trim()) {
      setError('Username is required');
      return;
    }

    if (!formData.password.trim() || formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!adminState) {
      setError('State information not available. Please log in again.');
      return;
    }

    try {
      setIsLoading(true);
      
      // Prepare request data - state is NOT included, it will be taken from JWT token
      const requestData = {
        institute_data: {
          name: formData.name.trim(),
          code: formData.code.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          address: formData.address.trim() || undefined,
          district: formData.district.trim(),
          // state is NOT included - will be auto-taken from JWT token
          pincode: formData.pincode.trim() || undefined,
          institute_type: formData.institute_type,
          affiliation_number: formData.affiliation_number.trim() || undefined,
          establishment_year: formData.establishment_year ? parseInt(formData.establishment_year) : undefined,
        },
        user_data: {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: 'institute',
        },
      };

      await apiService.createInstitute(requestData);
      
      // Reset form
      setFormData({
        name: '',
        code: '',
        email: '',
        phone: '',
        district: '',
        institute_type: 'School',
        address: '',
        pincode: '',
        affiliation_number: '',
        establishment_year: '',
        username: '',
        password: '',
        confirmPassword: '',
      });
      
      onSuccess();
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to create institution';
      setError(Array.isArray(errorMessage) ? errorMessage.map((e: any) => e.msg || e).join(', ') : errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4">
        <div className="flex items-center gap-3">
          <Building2 className="w-6 h-6 text-white" />
          <h3 className="text-white">Create New Institution</h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <X className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Institution Name */}
          <div>
            <label className="block text-gray-700 mb-2">Institution Name *</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="XYZ University"
                required
              />
            </div>
          </div>

          {/* Institution Code */}
          <div>
            <label className="block text-gray-700 mb-2">Institution Code *</label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="INST-001"
                required
              />
            </div>
          </div>

          {/* Institution Type */}
          <div>
            <label className="block text-gray-700 mb-2">Institution Type *</label>
            <select
              value={formData.institute_type}
              onChange={(e) => setFormData({ ...formData, institute_type: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="School">School</option>
              <option value="College">College</option>
            </select>
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-700 mb-2">Email Address *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="institution@example.com"
                required
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-gray-700 mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+91 XXXXXXXXXX"
            />
          </div>

          {/* State Display (Read-only, from JWT) */}
          <div>
            <label className="block text-gray-700 mb-2">State</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={adminState || 'Loading...'}
                disabled
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">Auto from JWT</span>
            </div>
          </div>

          {/* District */}
          <div>
            <label className="block text-gray-700 mb-2">District *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                disabled={!adminState || districtsLoading}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                required
              >
                <option value="">{districtsLoading ? 'Loading districts...' : adminState ? 'Select district' : 'State not available'}</option>
                {districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-gray-700 mb-2">Address</label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter complete address"
              rows={3}
            />
          </div>

          {/* Pincode */}
          <div>
            <label className="block text-gray-700 mb-2">Pincode</label>
            <input
              type="text"
              value={formData.pincode}
              onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="400001"
            />
          </div>

          {/* Affiliation Number */}
          <div>
            <label className="block text-gray-700 mb-2">Affiliation Number</label>
            <input
              type="text"
              value={formData.affiliation_number}
              onChange={(e) => setFormData({ ...formData, affiliation_number: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="AFF001"
            />
          </div>

          {/* Establishment Year */}
          <div>
            <label className="block text-gray-700 mb-2">Establishment Year</label>
            <input
              type="number"
              value={formData.establishment_year}
              onChange={(e) => setFormData({ ...formData, establishment_year: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1990"
              min="1800"
              max={new Date().getFullYear()}
            />
          </div>
        </div>

        {/* User Account Section */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h4 className="text-gray-900 font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5" />
            User Account Information
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Username */}
            <div>
              <label className="block text-gray-700 mb-2">Username *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="institute_username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-700 mb-2">Password *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 mb-2">Confirm Password *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                Create Institution
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
