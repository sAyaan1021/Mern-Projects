import axios, { AxiosInstance, AxiosError } from 'axios';

// Base URL configuration
const BASE_URL = 'https://multistratified-puppyishly-latrina.ngrok-free.dev';

// Create axios instance with default config
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage and redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('currentUser');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API Service
export const apiService = {
  // Authentication
  async login(username: string, password: string) {
    const response = await apiClient.post('/api/v1/auth/login', {
      username,
      password,
    });
    return response.data;
  },

  // Dashboard & Statistics
  async getDashboard() {
    const response = await apiClient.get('/api/v1/admin/dashboard');
    return response.data;
  },

  // District Management
  async getDistrictStats(districtName: string) {
    const response = await apiClient.get(`/api/v1/admin/districts/${encodeURIComponent(districtName)}`);
    return response.data;
  },

  // Institute Management
  async getInstitutes(params?: {
    district?: string;
    institute_type?: string;
    skip?: number;
    limit?: number;
  }) {
    const response = await apiClient.get('/api/v1/admin/institutes', { params });
    return response.data;
  },

  async getInstituteById(instituteId: number) {
    const response = await apiClient.get(`/api/v1/admin/institutes/${instituteId}`);
    return response.data;
  },

  async updateInstitute(instituteId: number, data: any) {
    const response = await apiClient.put(`/api/v1/admin/institutes/${instituteId}`, data);
    return response.data;
  },

  async deleteInstitute(instituteId: number) {
    const response = await apiClient.delete(`/api/v1/admin/institutes/${instituteId}`);
    return response.data;
  },

  // Location Services (Public - no auth required)
  async getStates() {
    const response = await apiClient.get('/api/v1/admin/locations/states');
    return response.data;
  },

  async getStatesSimple() {
    const response = await apiClient.get('/api/v1/admin/locations/states/simple');
    return response.data;
  },

  async getStateByName(stateName: string) {
    const response = await apiClient.get(`/api/v1/admin/locations/states/${encodeURIComponent(stateName)}`);
    return response.data;
  },

  async getStateDistricts(stateName: string) {
    const response = await apiClient.get(`/api/v1/admin/locations/states/${encodeURIComponent(stateName)}/districts`);
    return response.data;
  },

  async searchStates(query: string) {
    const response = await apiClient.get('/api/v1/admin/locations/states/search', {
      params: { query },
    });
    return response.data;
  },

  async searchDistricts(stateName: string, query: string) {
    const response = await apiClient.get(
      `/api/v1/admin/locations/states/${encodeURIComponent(stateName)}/districts/search`,
      {
        params: { query },
      }
    );
    return response.data;
  },

  // Notifications
  async getNotificationRoles() {
    const response = await apiClient.get('/api/v1/notifications/roles');
    return response.data;
  },

  async sendNotification(data: {
    title: string;
    message: string;
    target_roles: string[];
    priority_level?: 'low' | 'medium' | 'high' | 'urgent';
  }) {
    const response = await apiClient.post('/api/v1/notifications', data);
    return response.data;
  },

  async getNotifications(params?: { skip?: number; limit?: number }) {
    const response = await apiClient.get('/api/v1/notifications', { params });
    return response.data;
  },

  // Admin Chat
  async getChatAdmins() {
    const response = await apiClient.get('/api/v1/admin/chat/admins');
    return response.data;
  },

  async getConversationMessages(adminId: number, params?: { skip?: number; limit?: number }) {
    const response = await apiClient.get(`/api/v1/admin/chat/messages/${adminId}`, { params });
    return response.data;
  },

  async getMyConversation(params?: { skip?: number; limit?: number }) {
    const response = await apiClient.get('/api/v1/admin/chat/conversation', { params });
    return response.data;
  },

  async sendChatMessage(data: {
    receiver_admin_id: number;
    message: string;
  }) {
    const response = await apiClient.post('/api/v1/admin/chat/messages/send', data);
    return response.data;
  },

  // Institute Creation
  async createInstitute(data: {
    institute_data: {
      name: string;
      code: string;
      email?: string;
      phone?: string;
      address?: string;
      district: string;
      pincode?: string;
      institute_type: string;
      affiliation_number?: string;
      establishment_year?: number;
    };
    user_data: {
      username: string;
      email: string;
      password: string;
      role: string;
    };
  }) {
    const response = await apiClient.post('/api/v1/rbac/admin/create-institute', data);
    return response.data;
  },

  // ========== SUPER ADMIN APIs ==========

  // Admin Management
  async createAdmin(data: {
    admin_data: {
      first_name: string;
      last_name: string;
      email: string;
      phone?: string;
      date_of_birth?: string;
      gender?: string;
      address?: string;
      admin_id: string;
      designation?: string;
      department?: string;
      joining_date?: string;
      state: string;
      district: string;
      aadhar_number?: string;
      pan_number?: string;
      is_super_admin?: boolean;
    };
    user_data: {
      username: string;
      email: string;
      password: string;
      role: string;
    };
  }) {
    const response = await apiClient.post('/api/v1/rbac/super-admin/create-admin', data);
    return response.data;
  },

  async getAllAdmins(params?: {
    skip?: number;
    limit?: number;
    state?: string;
    is_active?: boolean;
  }) {
    const response = await apiClient.get('/api/v1/rbac/super-admin/admins', { params });
    return response.data;
  },

  async getAdminById(adminId: number) {
    const response = await apiClient.get(`/api/v1/rbac/super-admin/admins/${adminId}`);
    return response.data;
  },

  async updateAdmin(adminId: number, data: any) {
    const response = await apiClient.put(`/api/v1/rbac/super-admin/admins/${adminId}`, data);
    return response.data;
  },

  async deleteAdmin(adminId: number) {
    const response = await apiClient.delete(`/api/v1/rbac/super-admin/admins/${adminId}`);
    return response.data;
  },

  // Institute Management (Super Admin)
  async getAllInstitutesSuperAdmin(params?: {
    state?: string;
    district?: string;
    institute_type?: string;
    is_active?: boolean;
    skip?: number;
    limit?: number;
  }) {
    const response = await apiClient.get('/api/v1/rbac/super-admin/institutes', { params });
    return response.data;
  },

  async getInstituteAnalytics(instituteId: number) {
    const response = await apiClient.get(`/api/v1/rbac/super-admin/institutes/${instituteId}/analytics`);
    return response.data;
  },

  // Analytics
  async getStateAnalytics(stateName: string) {
    const response = await apiClient.get(`/api/v1/rbac/super-admin/states/${encodeURIComponent(stateName)}/analytics`);
    return response.data;
  },

  async getIndiaDashboard() {
    const response = await apiClient.get('/api/v1/rbac/super-admin/dashboard/india');
    return response.data;
  },
};

export default apiService;

