import { useState } from 'react';
import { Overview } from './cg-dashboard/Overview';
import { AnalyticsMap } from './cg-dashboard/AnalyticsMap';
import { Institutions } from './cg-dashboard/Institutions';
import { BulkData } from './cg-dashboard/BulkData';
import { NotificationPanel } from './cg-dashboard/NotificationPanel';
import { ProfileModal } from './cg-dashboard/ProfileModal';
import { ChatPanel } from './cg-dashboard/ChatPanel';
import { LayoutDashboard, Map, Building2, Database, LogOut, User, Bell, MessageSquare, X, Sparkles } from 'lucide-react';
import { User as UserType } from '../App';

interface CGAdminDashboardProps {
  user: UserType;
  onLogout: () => void;
}

export default function CGAdminDashboard({ user, onLogout }: CGAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [adminName, setAdminName] = useState(user.name || 'Admin User');
  const [adminRegion] = useState(user.stateName || 'Chhattisgarh');
  const [adminEmail, setAdminEmail] = useState(user.email || 'admincg@test.com');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics & Map', icon: Map },
    { id: 'institutions', label: 'Institutions', icon: Building2 },
    { id: 'bulk-data', label: 'Bulk Data', icon: Database },
  ];

  const handleLogout = () => {
    onLogout();
    setShowLogoutConfirm(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">Unified Education Platform</h1>
                <p className="text-sm text-gray-500">Admin Dashboard</p>
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3">
              {/* AI Assistant */}
              <button
                onClick={() => setShowChatbot(!showChatbot)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm">AI Assistant</span>
              </button>

              {/* Chat with Super Admin - Icon Only */}
              <button
                onClick={() => setShowChat(true)}
                className="p-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors hover:border-gray-400"
                title="Chat with Super Admin"
              >
                <MessageSquare className="w-5 h-5 text-gray-700" />
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors hover:border-gray-400"
                >
                  <Bell className="w-5 h-5 text-gray-700" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-medium">
                      {unreadNotifications}
                    </span>
                  )}
                </button>
              </div>

              {/* Admin Profile */}
              <button
                onClick={() => setShowProfile(true)}
                className="flex items-center gap-3 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-transparent hover:border-gray-300"
              >
                <div className="text-right">
                  <p className="text-sm text-gray-900">{adminName}</p>
                  <p className="text-xs text-gray-500">{adminRegion}</p>
                </div>
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
              </button>

              {/* Logout */}
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="p-2.5 bg-white border border-gray-300 rounded-lg hover:bg-red-50 transition-colors hover:border-red-300 group"
                title="Logout"
              >
                <LogOut className="w-5 h-5 text-gray-700 group-hover:text-red-600" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1 mt-6 border-b border-gray-200">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-all ${
                    activeTab === item.id
                      ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-6">
        {activeTab === 'overview' && <Overview region={adminRegion} />}
        {activeTab === 'analytics' && <AnalyticsMap region={adminRegion} />}
        {activeTab === 'institutions' && <Institutions region={adminRegion} />}
        {activeTab === 'bulk-data' && <BulkData />}
      </main>

      {/* Notification Panel */}
      {showNotifications && (
        <NotificationPanel
          onClose={() => setShowNotifications(false)}
          onClearUnread={() => setUnreadNotifications(0)}
        />
      )}

      {/* Profile Modal */}
      {showProfile && (
        <ProfileModal
          name={adminName}
          email={adminEmail}
          region={adminRegion}
          onClose={() => setShowProfile(false)}
          onSave={(name, email) => {
            setAdminName(name);
            setAdminEmail(email);
            setShowProfile(false);
          }}
        />
      )}

      {/* Logout Confirmation */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <LogOut className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-gray-900">Confirm Logout</h3>
                <p className="text-sm text-gray-600">Are you sure you want to log out?</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat with Super Admin */}
      {showChat && <ChatPanel onClose={() => setShowChat(false)} />}

      {showChatbot && (
        <div className="fixed top-20 right-6 w-96 h-[500px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col z-40">
          <div className="bg-blue-600 text-white px-6 py-4 rounded-t-xl flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Assistant
              </h3>
              <p className="text-xs text-blue-100 mt-1">Ask me anything about the platform</p>
            </div>
            <button
              onClick={() => setShowChatbot(false)}
              className="hover:bg-blue-700 rounded-lg p-1 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {/* Sample messages */}
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-4 h-4 text-blue-600" />
              </div>
              <div className="bg-gray-100 rounded-lg p-3 max-w-[80%]">
                <p className="text-sm text-gray-900">Hello! How can I help you today?</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <div className="bg-blue-600 rounded-lg p-3 max-w-[80%]">
                <p className="text-sm text-white">Show me enrollment statistics</p>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-4 h-4 text-blue-600" />
              </div>
              <div className="bg-gray-100 rounded-lg p-3 max-w-[80%]">
                <p className="text-sm text-gray-900">Based on the current data, your state has a total enrollment of 1,245,678 students across 2,547 schools with a literacy rate of 77.3%.</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

