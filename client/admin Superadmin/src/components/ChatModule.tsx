import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Send, Search, AlertCircle, MessageSquare } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Admin {
  id: number;
  admin_id: string;
  first_name: string;
  last_name: string;
  email: string;
  state: string;
  district: string | null;
  is_super_admin: boolean;
  last_message: {
    id: number;
    message: string;
    created_at: string;
    is_read: boolean;
    sender_admin_id: number;
  } | null;
}

interface Message {
  id: number;
  message: string;
  sender_admin_id: number;
  receiver_admin_id: number;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

export function ChatModule() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchAdmins();
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, []);

  useEffect(() => {
    if (selectedAdmin) {
      fetchMessages(selectedAdmin.id);
      // Poll for new messages every 3 seconds
      const interval = setInterval(() => {
        fetchMessages(selectedAdmin.id, true);
      }, 3000);
      setPollingInterval(interval);
      return () => {
        clearInterval(interval);
      };
    }
  }, [selectedAdmin]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchAdmins = async () => {
    try {
      setIsLoading(true);
      setError(null);
      // For super admin, use the super admin endpoint which returns an array directly
      const data = await apiService.getAllAdmins({ skip: 0, limit: 1000 });
      
      // Super admin endpoint returns array directly: [{ id, admin_id, first_name, ... }, ...]
      const adminsList = Array.isArray(data) ? data : [];
      
      if (adminsList.length === 0) {
        setAdmins([]);
        setError(null); // No error, just no admins
        return;
      }
      
      // Transform admin data to match expected format
      // Note: Super admin endpoint doesn't include last_message, so we'll fetch it separately if needed
      const transformedAdmins = adminsList.map((admin: any) => ({
        id: admin.id,
        admin_id: admin.admin_id,
        first_name: admin.first_name,
        last_name: admin.last_name,
        email: admin.email,
        state: admin.state,
        district: admin.district,
        is_super_admin: admin.is_super_admin || false,
        last_message: admin.last_message || null, // Will be null if not provided by API
      }));
      
      setAdmins(transformedAdmins);
      if (transformedAdmins.length > 0 && !selectedAdmin) {
        setSelectedAdmin(transformedAdmins[0]);
      }
    } catch (err: any) {
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Failed to load admins';
      
      if (Array.isArray(errorDetail)) {
        errorMessage = errorDetail.map((e: any) => e.msg || e).join(', ');
      } else if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      console.error('Failed to fetch admins:', err);
      setAdmins([]); // Clear admins on error
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (adminId: number, silent = false) => {
    try {
      if (!silent) setIsLoadingMessages(true);
      const data = await apiService.getConversationMessages(adminId, { skip: 0, limit: 100 });
      setMessages(Array.isArray(data) ? data.reverse() : []);
    } catch (err: any) {
      if (!silent) {
        setError(err.response?.data?.detail || err.message || 'Failed to load messages');
      }
      console.error('Failed to fetch messages:', err);
    } finally {
      if (!silent) setIsLoadingMessages(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedAdmin) return;

    try {
      const sentMessage = await apiService.sendChatMessage({
        receiver_admin_id: selectedAdmin.id,
        message: newMessage.trim(),
      });

      // Add message to local state immediately for better UX
      setMessages(prev => [...prev, sentMessage]);
      setNewMessage('');
      
      // Refresh admin list to update last message
      fetchAdmins();
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to send message');
      console.error('Failed to send message:', err);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredAdmins = admins.filter(admin =>
    `${admin.first_name} ${admin.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isMessageFromSuperAdmin = (message: Message) => {
    // Super admin is the current user, so if sender is not the selected admin, it's from super admin
    return message.sender_admin_id !== selectedAdmin?.id;
  };

  return (
    <div className="h-[calc(100vh-12rem)] min-h-[600px]">
      <Card className="h-full shadow-lg border-0">
        <CardContent className="p-0 h-full flex flex-col bg-gray-50">
          {error && (
            <div className="p-4 bg-red-50 border-b border-red-200 flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
          <div className="flex flex-col md:flex-row h-full">
            {/* Admin List - Left Side Only */}
            <div className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-gray-200 flex flex-col flex-shrink-0 bg-white shadow-sm">
              {/* Search */}
              <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search admins..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Admin List */}
              {isLoading ? (
                <div className="p-8 text-center flex-1 flex items-center justify-center">
                  <div>
                    <svg className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-gray-600 text-sm font-medium">Loading admins...</p>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto">
                  <div className="divide-y divide-gray-100">
                    {filteredAdmins.map((admin) => (
                      <button
                        key={admin.id}
                        onClick={() => setSelectedAdmin(admin)}
                        className={`w-full p-3 md:p-4 text-left hover:bg-blue-50/50 transition-all duration-200 ${
                          selectedAdmin?.id === admin.id 
                            ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-l-blue-600 shadow-sm' 
                            : 'hover:border-l-2 hover:border-l-blue-200'
                        }`}
                      >
                        <div className="flex items-start gap-2 md:gap-3">
                          <Avatar className="w-10 h-10 md:w-12 md:h-12 flex-shrink-0">
                            <AvatarFallback className="bg-blue-600 text-white text-xs md:text-sm">
                              {getInitials(admin.first_name, admin.last_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <div className="min-w-0 flex-1">
                                <p className="text-gray-900 font-medium truncate text-sm md:text-base">
                                  {admin.first_name} {admin.last_name}
                                </p>
                                <p className="text-blue-600 text-xs md:text-sm truncate">{admin.state}</p>
                              </div>
                              {admin.last_message && (
                                <span className="text-gray-500 text-xs flex-shrink-0 whitespace-nowrap">
                                  {formatTime(admin.last_message.created_at)}
                                </span>
                              )}
                            </div>
                            {admin.last_message && (
                              <p className="text-gray-600 truncate text-xs md:text-sm">
                                {admin.last_message.message}
                              </p>
                            )}
                          </div>
                          {admin.last_message && !admin.last_message.is_read && admin.last_message.sender_admin_id === admin.id && (
                            <div className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 text-xs">
                              1
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                  {filteredAdmins.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      <p>No admins found</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-white">
              {selectedAdmin ? (
                <>
                  {/* Chat Header */}
                  <div className="p-3 md:p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/30 flex-shrink-0 shadow-sm">
                    <div className="flex items-center gap-2 md:gap-3">
                      <Avatar className="w-10 h-10 md:w-12 md:h-12 flex-shrink-0">
                        <AvatarFallback className="bg-blue-600 text-white text-xs md:text-sm">
                          {getInitials(selectedAdmin.first_name, selectedAdmin.last_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-gray-900 font-semibold text-sm md:text-base truncate">
                          {selectedAdmin.first_name} {selectedAdmin.last_name}
                        </h3>
                        <p className="text-gray-600 text-xs md:text-sm truncate">
                          {selectedAdmin.state}
                          {selectedAdmin.district && ` • ${selectedAdmin.district}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  {isLoadingMessages ? (
                    <div className="flex-1 flex items-center justify-center bg-gray-50/50">
                      <div className="text-center">
                        <svg className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-gray-600 text-sm font-medium">Loading messages...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto p-3 md:p-4 bg-gradient-to-b from-white to-gray-50/30">
                      <div className="space-y-3 md:space-y-4">
                        {messages.map((message) => {
                          const isFromSuperAdmin = isMessageFromSuperAdmin(message);
                          return (
                            <div
                              key={message.id}
                              className={`flex ${isFromSuperAdmin ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-2.5 md:px-5 md:py-3 shadow-sm ${
                                  isFromSuperAdmin
                                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
                                    : 'bg-white border border-gray-200 text-gray-900'
                                }`}
                              >
                                <p className="text-sm md:text-base break-words">{message.message}</p>
                                <p
                                  className={`text-xs mt-1 ${
                                    isFromSuperAdmin ? 'text-blue-100' : 'text-gray-500'
                                  }`}
                                >
                                  {formatTime(message.created_at)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>
                      {messages.length === 0 && (
                        <div className="flex items-center justify-center h-full text-gray-500">
                          <p className="text-sm md:text-base">No messages yet. Start the conversation!</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message Input */}
                  <form onSubmit={handleSendMessage} className="p-3 md:p-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/30 flex-shrink-0 shadow-sm">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        className="flex-1 text-sm md:text-base rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                      <Button 
                        type="submit" 
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 flex-shrink-0 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50" 
                        disabled={!newMessage.trim()}
                      >
                        <Send className="w-4 h-4 md:w-5 md:h-5" />
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 p-8">
                  <div className="text-center">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="text-sm md:text-base">
                      {isLoading ? 'Loading admins...' : 'Select an admin to start chatting'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
