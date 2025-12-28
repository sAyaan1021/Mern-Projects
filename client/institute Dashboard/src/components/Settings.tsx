import { useState } from 'react';
import { Save, Upload, Building, Mail, Phone, Globe, MapPin, Lock } from 'lucide-react';

interface SettingsProps {
  role: 'school' | 'institution';
}

export function Settings({ role }: SettingsProps) {
  const entityName = role === 'school' ? 'School' : 'Institution';
  const [institutionData, setInstitutionData] = useState({
    name: `Prestige ${entityName}`,
    email: `contact@prestige${role}.edu`,
    phone: '+1 234-567-8900',
    website: 'www.prestigeinstitution.edu',
    address: '123 Education Street, Academic City, ST 12345',
    established: '1985',
    accreditation: 'NAAC A++',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleInstitutionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Institution details updated successfully!');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    alert('Password changed successfully!');
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-gray-800 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your {role} settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Institution Details */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Building size={24} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="text-gray-800">{entityName} Details</h3>
                  <p className="text-sm text-gray-600">Update your {role} information</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleInstitutionSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">{entityName} Name *</label>
                <input
                  type="text"
                  value={institutionData.name}
                  onChange={(e) => setInstitutionData({ ...institutionData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Mail size={16} />
                      Email Address *
                    </div>
                  </label>
                  <input
                    type="email"
                    value={institutionData.email}
                    onChange={(e) => setInstitutionData({ ...institutionData, email: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Phone size={16} />
                      Phone Number *
                    </div>
                  </label>
                  <input
                    type="tel"
                    value={institutionData.phone}
                    onChange={(e) => setInstitutionData({ ...institutionData, phone: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Globe size={16} />
                      Website URL
                    </div>
                  </label>
                  <input
                    type="text"
                    value={institutionData.website}
                    onChange={(e) => setInstitutionData({ ...institutionData, website: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Year Established</label>
                  <input
                    type="text"
                    value={institutionData.established}
                    onChange={(e) => setInstitutionData({ ...institutionData, established: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    Address *
                  </div>
                </label>
                <textarea
                  value={institutionData.address}
                  onChange={(e) => setInstitutionData({ ...institutionData, address: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Accreditation</label>
                <input
                  type="text"
                  value={institutionData.accreditation}
                  onChange={(e) => setInstitutionData({ ...institutionData, accreditation: e.target.value })}
                  placeholder="e.g., NAAC A++"
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition"
              >
                <Save size={20} />
                Save Changes
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-50 rounded-lg">
                  <Lock size={24} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-gray-800">Change Password</h3>
                  <p className="text-sm text-gray-600">Update your account password</p>
                </div>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Current Password *</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">New Password *</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Confirm New Password *</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
              >
                <Lock size={20} />
                Update Password
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Logo Upload */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-gray-800 mb-4">{entityName} Logo</h3>
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <Building size={48} className="text-white" />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm">
                <Upload size={16} />
                Upload New Logo
              </button>
              <p className="text-xs text-gray-500 mt-2">PNG, JPG (Max 2MB)</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm">
                Notification Settings
              </button>
              <button className="w-full text-left px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm">
                Privacy Settings
              </button>
              <button className="w-full text-left px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm">
                Backup & Restore
              </button>
              <button className="w-full text-left px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm">
                System Preferences
              </button>
            </div>
          </div>

          {/* System Info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-gray-800 mb-4">System Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Version</span>
                <span className="text-gray-900">v2.5.0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Last Backup</span>
                <span className="text-gray-900">2 hours ago</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Storage</span>
                <span className="text-gray-900">45.2 GB / 100 GB</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Users</span>
                <span className="text-gray-900">3,031 Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
