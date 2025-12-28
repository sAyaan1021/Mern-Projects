import { LayoutDashboard, Map, Building2, Database, LogOut, User, Sparkles, Bell, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { AIChatbot } from './AIChatbot';
import { NotificationPanel } from './NotificationPanel';
import { ProfileModal } from './ProfileModal';
import { LogoutModal } from './LogoutModal';
import { SuperAdminChat } from './SuperAdminChat';

interface NavigationProps {
  activeTab: 'overview' | 'analytics' | 'institutions' | 'bulk';
  setActiveTab: (tab: 'overview' | 'analytics' | 'institutions' | 'bulk') => void;
  adminName: string;
}

export function Navigation({ activeTab, setActiveTab, adminName }: NavigationProps) {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isSuperAdminChatOpen, setIsSuperAdminChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [unreadChatCount, setUnreadChatCount] = useState(2);

  const navItems = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics' as const, label: 'Analytics & Map', icon: Map },
    { id: 'institutions' as const, label: 'Institutions', icon: Building2 },
    { id: 'bulk' as const, label: 'Bulk Data', icon: Database },
  ];

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        {/* Top Header */}
        <div className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo and Title */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <LayoutDashboard className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-semibold text-gray-900">Admin Dashboard</h1>
                  <p className="text-xs text-gray-500">Unified Education Platform</p>
                </div>
              </div>

              {/* Right Side Actions */}
              <div className="flex items-center gap-3">
                {/* AI Assistant Button */}
                <button 
                  onClick={() => setIsChatbotOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all hover:shadow-md active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="hidden sm:inline">AI Assistant</span>
                </button>

                {/* Super Admin Chat */}
                <div className="relative">
                  <button 
                    onClick={() => {
                      setIsSuperAdminChatOpen(true);
                      setUnreadChatCount(0);
                    }}
                    className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Chat with Super Admin"
                  >
                    <MessageSquare className="w-5 h-5" />
                    {unreadChatCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-green-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadChatCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Notifications */}
                <div className="relative">
                  <button 
                    onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                    className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {isNotificationOpen && (
                    <NotificationPanel 
                      onClose={() => setIsNotificationOpen(false)}
                      onMarkAllRead={() => setUnreadCount(0)}
                    />
                  )}
                </div>

                {/* Profile & Logout */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsProfileOpen(true)}
                    className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden md:inline">{adminName}</span>
                  </button>
                  <button 
                    onClick={() => setIsLogoutModalOpen(true)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-95"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex gap-1 overflow-x-auto">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === item.id
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AIChatbot isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />
      <SuperAdminChat isOpen={isSuperAdminChatOpen} onClose={() => setIsSuperAdminChatOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} adminName={adminName} />
      <LogoutModal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} />
    </>
  );
}