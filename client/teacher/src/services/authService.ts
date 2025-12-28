import apiClient, { setAccessToken, setUserData, clearAuthData } from "./apiService";

export interface LoginCredentials {
  username?: string;
  email?: string;
  password: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
  last_login: string | null;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>("/auth/login", credentials);

  // Persist token and user data for subsequent requests
  setAccessToken(response.data.access_token);
  setUserData(response.data.user);

  return response.data;
};

export const logout = () => {
  // If backend later exposes a logout endpoint, call it here.
  // For now, just clear the local token and user data.
  clearAuthData();
};



