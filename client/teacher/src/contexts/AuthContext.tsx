import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { AuthUser, LoginCredentials, LoginResponse, login as loginRequest, logout as logoutRequest } from "../services/authService";
import { getAccessToken, getUserData, setTokenExpiredCallback, clearAuthData } from "../services/apiService";
import { isTokenExpired } from "../utils/jwt";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<LoginResponse | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore user data from localStorage on initial load
  useEffect(() => {
    const initializeAuth = () => {
      const token = getAccessToken();
      const storedUser = getUserData();

      if (token && storedUser) {
        // Check if token is expired
        if (isTokenExpired(token)) {
          // Token is expired, clear auth data
          clearAuthData();
          setUser(null);
        } else {
          // Token is valid, restore user data
          setUser(storedUser as AuthUser);
        }
      } else {
        // No token or user data, ensure clean state
        setUser(null);
      }

      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Set up token expiration callback
  useEffect(() => {
    const handleTokenExpired = () => {
      setUser(null);
      // Redirect to login page using window.location if not already there
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    };

    setTokenExpiredCallback(handleTokenExpired);

    // Cleanup on unmount
    return () => {
      setTokenExpiredCallback(() => {});
    };
  }, []);

  // Periodically check token expiry (every 5 minutes)
  useEffect(() => {
    const checkTokenExpiry = () => {
      const token = getAccessToken();
      if (token && isTokenExpired(token)) {
        clearAuthData();
        setUser(null);
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    };

    // Check immediately
    checkTokenExpiry();

    // Set up interval to check every 5 minutes
    const interval = setInterval(checkTokenExpiry, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (credentials: LoginCredentials): Promise<LoginResponse | null> => {
    setIsLoading(true);
    try {
      const data = await loginRequest(credentials);
      // User data is already stored in localStorage by loginRequest
      setUser(data.user);
      return data;
    } catch (error) {
      // Clear any stale data on login failure
      clearAuthData();
      setUser(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = useCallback(() => {
    logoutRequest();
    setUser(null);
    // Navigation will be handled by components that have access to router
    // or by the token expiry callback
  }, []);

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user && !!getAccessToken() && !isTokenExpired(getAccessToken()!),
    isLoading,
    login: handleLogin,
    logout: handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};



