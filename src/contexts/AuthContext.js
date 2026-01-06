'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await authAPI.verify();
      if (response.ok) {
        setAdmin(response.admin);
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('admin');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      if (response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('admin', JSON.stringify(response.admin));
        setAdmin(response.admin);
        return { success: true };
      }
      return { success: false, error: response.message || 'Invalid response' };
    } catch (error) {
      console.error('Login error:', error);
      // Handle CORS and network errors
      if (error.isNetworkError || error.message?.includes('Network Error') || error.code === 'ERR_NETWORK') {
        return {
          success: false,
          error: 'Cannot connect to server. Please ensure the backend server is running on port 5000.',
        };
      }
      // Handle CORS errors specifically
      if (error.message?.includes('CORS') || error.message?.includes('cross-origin')) {
        return {
          success: false,
          error: 'CORS error: Backend server may not be configured correctly. Check server CORS settings.',
        };
      }
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Login failed',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    setAdmin(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

