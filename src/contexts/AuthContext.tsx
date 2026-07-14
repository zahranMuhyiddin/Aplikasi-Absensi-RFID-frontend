import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { authService, ChangePasswordData } from '../services/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: (data: ChangePasswordData) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize Auth State from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUserJson = localStorage.getItem('user');

      if (storedToken && storedUserJson) {
        setToken(storedToken);
        try {
          const parsedUser = JSON.parse(storedUserJson);
          setUser(parsedUser);

          // Sync profile with backend
          const profileData = await authService.getProfile();
          if (profileData.success && profileData.data) {
            setUser(profileData.data);
            localStorage.setItem('user', JSON.stringify(profileData.data));
          }
        } catch (error) {
          console.error('Failed to restore auth session:', error);
          // Session might be expired or malformed
          handleLogoutLocal();
        }
      }
      setLoading(false);
    };

    initializeAuth();

    // Listen to global 401 interceptor events
    const handleUnauthorized = () => {
      handleLogoutLocal();
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
    };
  }, []);

  const handleLogoutLocal = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
  };

  const login = async (username: string, password: string) => {
    try {
      const response = await authService.login(username, password);
      if (response.success && response.data) {
        const { token: receivedToken, user: receivedUser } = response.data;
        localStorage.setItem('token', receivedToken);
        localStorage.setItem('user', JSON.stringify(receivedUser));
        setToken(receivedToken);
        setUser(receivedUser);
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      // Call endpoint (optional fallback if backend already deleted session)
      await authService.logout().catch(() => {});
    } finally {
      handleLogoutLocal();
    }
  };

  const refreshProfile = async () => {
    try {
      const response = await authService.getProfile();
      if (response.success && response.data) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
      }
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
    }
  };

  const changePassword = async (data: ChangePasswordData) => {
    try {
      const response = await authService.changePassword(data);
      if (!response.success) {
        throw new Error(response.message || 'Failed to change password');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to change password';
      throw new Error(message);
    }
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        logout,
        refreshProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
