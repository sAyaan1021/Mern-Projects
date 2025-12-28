import axios, { AxiosError } from "axios";
import { isTokenExpired } from "../utils/jwt";

const API_BASE_URL = "https://multistratified-puppyishly-latrina.ngrok-free.dev/api/v1";

// Simple token storage helpers – you can later replace this with a more
// advanced solution if needed (e.g. refresh tokens, secure storage, etc.)
const ACCESS_TOKEN_KEY = "access_token";
const USER_DATA_KEY = "user_data";

export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token: string | null) => {
  if (!token) {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    return;
  }
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const getUserData = () => {
  const userData = localStorage.getItem(USER_DATA_KEY);
  if (!userData) return null;
  try {
    return JSON.parse(userData);
  } catch {
    return null;
  }
};

export const setUserData = (user: any | null) => {
  if (!user) {
    localStorage.removeItem(USER_DATA_KEY);
    return;
  }
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
};

export const clearAuthData = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(USER_DATA_KEY);
};

// Callback for handling token expiration
let onTokenExpired: (() => void) | null = null;

export const setTokenExpiredCallback = (callback: () => void) => {
  onTokenExpired = callback;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
});

// Attach Authorization header automatically when token is available
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      // Check if token is expired before making the request
      if (isTokenExpired(token)) {
        // Token is expired, clear auth data and trigger logout
        clearAuthData();
        if (onTokenExpired) {
          onTokenExpired();
        }
        return Promise.reject(new Error("Token expired"));
      }
      if (!config.headers) {
        config.headers = {} as any;
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 Unauthorized responses (token expired or invalid)
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token is invalid or expired, clear auth data
      clearAuthData();
      if (onTokenExpired) {
        onTokenExpired();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;



