import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Send, MessageSquare, AlertCircle, Shield } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: number;
  message: string;
  sender_admin_id: number;
  receiver_admin_id: number;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

export function AdminChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchMessages();
    // Poll for new messages every 3 seconds
    const interval = setInterval(() => {
      fetchMessages(true);
    }, 3000);
    setPollingInterval(interval);
    return () => {
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      setError(null);
      const data = await apiService.getMyConversation({ skip: 0, limit: 100 });
      setMessages(Array.isArray(data) ? data.reverse() : []);
    } catch (err: any) {
      if (!silent) {
        setError(err.response?.data?.detail || err.message || 'Failed to load messages');
      }
      console.error('Failed to fetch messages:', err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      setIsSending(true);
      setError(null);
      
      // Find super admin ID from existing messages
      // Super admin is the one who is not the current admin
      let superAdminId = 0;
      if (messages.length > 0) {
        // Find a message where sender is not us - that's the super admin
        const superAdminMessage = messages.find(msg => {
          const isFromMe = msg.sender_admin_id === (user?.admin_data?.id || 0);
          return !isFromMe;
        });
        if (superAdminMessage) {
          superAdminId = superAdminMessage.sender_admin_id;
        }
      }

      // If we still don't have super admin ID, we'll need to get it
      // For now, try with 1 (common super admin ID) or let backend handle it
      // The backend should handle this for regular admins
      const sentMessage = await apiService.sendChatMessage({
        receiver_admin_id: superAdminId || 1, // Backend should handle this for regular admins
        message: newMessage.trim(),
      });

      // Add message to local state immediately
      setMessages(prev => [...prev, sentMessage]);
      setNewMessage('');
      
      // Refresh messages to get updated list
      setTimeout(() => fetchMessages(true), 500);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to send message');
      console.error('Failed to send message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Determine if message is from current admin (user) or super admin
  const isMessageFromMe = (message: Message) => {
    // If we have user data with admin_data, we can check
    // For now, we'll assume if sender_admin_id matches our admin ID, it's from us
    // The backend should provide this info
    return message.sender_admin_id === (user?.admin_data?.id || 0);
  };

  return (
    <div className="h-[calc(100vh-12rem)]">
      <Card className="h-full">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Chat with Super Admin</h3>
                <p className="text-blue-100 text-sm">Get support and assistance</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border-b border-red-200 flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Messages */}
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-gray-600 text-sm">Loading messages...</p>
              </div>
            </div>
          ) : (
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500 py-12">
                    <MessageSquare className="w-16 h-16 mb-4 text-gray-300" />
                    <p className="text-lg font-medium mb-2">No messages yet</p>
                    <p className="text-sm">Start a conversation with the Super Admin</p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isFromMe = isMessageFromMe(message);
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isFromMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className="flex items-start gap-2 max-w-[70%]">
                          {!isFromMe && (
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-indigo-600 text-white text-xs">
                                <Shield className="w-4 h-4" />
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div
                            className={`rounded-lg px-4 py-2 ${
                              isFromMe
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.message}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isFromMe ? 'text-blue-100' : 'text-gray-500'
                              }`}
                            >
                              {formatTime(message.created_at)}
                            </p>
                          </div>
                          {isFromMe && (
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-blue-600 text-white text-xs">
                                {user?.username?.[0].toUpperCase() || 'A'}
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          )}

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex gap-2">
              <Input
                placeholder="Type your message to Super Admin..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1"
                disabled={isSending}
              />
              <Button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700" 
                disabled={!newMessage.trim() || isSending}
              >
                {isSending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

