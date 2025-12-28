import apiClient from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LoginRequest {
  username?: string; // Backend automatically handles both username and email - use this field for either
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    is_active: boolean;
    is_verified: boolean;
    is_superuser: boolean;
    created_at: string;
    updated_at?: string;
    last_login?: string;
    student_data?: {
      id: number;
      enrollment_number: string;
      first_name: string;
      last_name: string;
      current_class: string;
      institute_id: number;
      teacher_id: number;
      institute_type: 'School' | 'Institute' | 'College';
    };
  };
}

export const authService = {
  // Login
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    console.log('credentials', credentials);
  
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    console.log('response', response.data);
    const { access_token, user } = response.data;
    
    // Store token and user
    await AsyncStorage.setItem('access_token', access_token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    
    return response.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('user');
  },

  // Get stored user
  getStoredUser: async (): Promise<LoginResponse['user'] | null> => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  // Get stored token
  getStoredToken: async (): Promise<string | null> => {
    return await AsyncStorage.getItem('access_token');
  },

  // Check if user is authenticated
  isAuthenticated: async (): Promise<boolean> => {
    const token = await AsyncStorage.getItem('access_token');
    return !!token;
  },
};

