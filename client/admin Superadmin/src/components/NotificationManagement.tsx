import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import { Send, CheckCircle, Calendar, Users as UsersIcon, AlertCircle } from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Role {
  value: string;
  label: string;
  level: number;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  priority_level: string;
  target_roles: string[];
  sender_id: string;
  created_at: string;
  updated_at: string;
}

interface NotificationManagementProps {
  compact?: boolean;
}

export function NotificationManagement({ compact = false }: NotificationManagementProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRoles, setTargetRoles] = useState<string[]>([]);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchRoles();
    fetchNotifications();
  }, []);

  const fetchRoles = async () => {
    try {
      const data = await apiService.getNotificationRoles();
      // Filter out super_admin from available roles
      const roles = (data.roles || []).filter((role: Role) => role.value !== 'super_admin');
      setAvailableRoles(roles);
    } catch (err: any) {
      console.error('Failed to fetch roles:', err);
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to load roles';
      setError(errorMessage);
    }
  };

  const fetchNotifications = async () => {
    try {
      setIsLoadingNotifications(true);
      setError(null);
      const data = await apiService.getNotifications({ skip: 0, limit: 100 });
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to fetch notifications:', err);
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Failed to load notifications';
      
      if (Array.isArray(errorDetail)) {
        errorMessage = errorDetail.map((e: any) => e.msg || e).join(', ');
      } else if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim() || !message.trim() || targetRoles.length === 0) {
      setError('Please fill in all required fields and select at least one target role');
      return;
    }

    try {
      setIsLoading(true);
      
      // Send exactly what the user selected - no auto-addition
      await apiService.sendNotification({
        title: title.trim(),
        message: message.trim(),
        target_roles: targetRoles, // Send exactly what user selected
        priority_level: priority,
      });

      setSuccess('Notification sent successfully!');
      setTitle('');
      setMessage('');
      setTargetRoles([]);
      setPriority('medium');
      
      // Refresh notifications list
      fetchNotifications();
    } catch (err: any) {
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Failed to send notification';
      
      if (Array.isArray(errorDetail)) {
        errorMessage = errorDetail.map((e: any) => e.msg || e).join(', ');
      } else if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRole = (roleValue: string) => {
    setTargetRoles(prev =>
      prev.includes(roleValue)
        ? prev.filter(r => r !== roleValue)
        : [...prev, roleValue]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Send Notification Form */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Notification
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">Error</p>
                <p className="text-xs mt-1">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800 flex-shrink-0"
              >
                ×
              </button>
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">{success}</span>
            </div>
          )}
          <form onSubmit={handleSendNotification} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Notification Title *</Label>
              <Input
                id="title"
                placeholder="Enter notification title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={255}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Notification Message *</Label>
              <Textarea
                id="message"
                placeholder="Enter your notification message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Target Roles *</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-3 border border-gray-300 rounded-xl min-h-[100px] bg-gray-50/50">
                {availableRoles.map((role) => {
                  const isSelected = targetRoles.includes(role.value);
                  
                  return (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => toggleRole(role.value)}
                      className={`p-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                          : 'bg-white text-gray-700 hover:bg-blue-50 hover:border-blue-300 border border-gray-200'
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>
              {targetRoles.length === 0 && (
                <p className="text-xs text-gray-500">
                  Select at least one role to send the notification to.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority Level</Label>
              <Select value={priority} onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setPriority(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="urgent">Urgent - Critical</SelectItem>
                  <SelectItem value="high">High - Important</SelectItem>
                  <SelectItem value="medium">Medium - Normal</SelectItem>
                  <SelectItem value="low">Low - Information</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3">
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all rounded-xl font-medium" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-2 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Notification
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border-gray-300 hover:bg-gray-50 transition-all"
                onClick={() => {
                  setTitle('');
                  setMessage('');
                  setTargetRoles([]);
                  setPriority('medium');
                  setError(null);
                  setSuccess(null);
                }}
              >
                Clear Form
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Preview & Stats */}
      <div className="space-y-6">
        {/* Preview Card */}
        {title || message ? (
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50">
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 bg-white">
              <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-gray-900 font-semibold">{title || 'Notification Title'}</h4>
                  <Badge variant="outline" className={getPriorityColor(priority)}>
                    {priority.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-gray-600 text-sm">
                  {message || 'Your message will appear here...'}
                </p>
                {targetRoles.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="text-xs text-gray-500 mb-1">Target Roles:</p>
                    <div className="flex flex-wrap gap-1">
                      {targetRoles.map(role => {
                        const roleInfo = availableRoles.find(r => r.value === role);
                        return (
                          <Badge key={role} variant="outline" className="text-xs">
                            {roleInfo?.label || role}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Stats Card */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
            <CardTitle className="flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-green-600" />
              Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 bg-white">
            <div>
              <p className="text-gray-600 mb-1">Total Notifications</p>
              <p className="text-gray-900 text-2xl font-semibold">{notifications.length}</p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Sent Today</p>
              <p className="text-gray-900 text-2xl font-semibold">
                {notifications.filter(n => {
                  const today = new Date().toDateString();
                  return new Date(n.created_at).toDateString() === today;
                }).length}
              </p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Selected Roles</p>
              <p className="text-gray-900">{targetRoles.length} role(s)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notification History */}
      <Card className="lg:col-span-3 shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Notification History
          </CardTitle>
        </CardHeader>
        <CardContent className="bg-white">
          {isLoadingNotifications ? (
            <div className="text-center py-12">
              <svg className="w-10 h-10 animate-spin text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-600 font-medium">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No notifications sent yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold text-gray-700">Date</TableHead>
                    <TableHead className="font-semibold text-gray-700">Title</TableHead>
                    <TableHead className="font-semibold text-gray-700">Message</TableHead>
                    <TableHead className="font-semibold text-gray-700">Target Roles</TableHead>
                    <TableHead className="font-semibold text-gray-700">Priority</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {notifications.map((notification) => (
                    <TableRow key={notification.id} className="hover:bg-blue-50/50 transition-colors">
                      <TableCell className="whitespace-nowrap">
                        {formatDate(notification.created_at)}
                      </TableCell>
                      <TableCell className="font-medium">{notification.title}</TableCell>
                      <TableCell className="max-w-xs truncate">{notification.message}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {notification.target_roles.map(role => {
                            const roleInfo = availableRoles.find(r => r.value === role);
                            return (
                              <Badge key={role} variant="outline" className="text-xs">
                                {roleInfo?.label || role}
                              </Badge>
                            );
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getPriorityColor(notification.priority_level)}>
                          {notification.priority_level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Sent
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
