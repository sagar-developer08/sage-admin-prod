'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { employeeAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';

const EmployeeAuthContext = createContext(null);

export function EmployeeAuthProvider({ children }) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('employeeToken');
      const employeeData = localStorage.getItem('employee');

      if (!token || !employeeData) {
        setLoading(false);
        return;
      }

      // Verify token by getting employee profile (employee-only route)
      try {
        const response = await employeeAPI.getProfile();
        if (response) {
          setEmployee(response);
          // Keep local storage in sync with latest profile
          localStorage.setItem('employee', JSON.stringify(response));
        } else {
          throw new Error('Invalid token');
        }
      } catch (error) {
        localStorage.removeItem('employeeToken');
        localStorage.removeItem('employee');
        setEmployee(null);
      }
    } catch (error) {
      console.error('Employee auth check failed:', error);
      localStorage.removeItem('employeeToken');
      localStorage.removeItem('employee');
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await employeeAPI.login(email, password);
      if (response.token && response.employee) {
        localStorage.setItem('employeeToken', response.token);
        localStorage.setItem('employee', JSON.stringify(response.employee));
        setEmployee(response.employee);
        return { success: true };
      }
      return { success: false, error: response.message || 'Invalid response' };
    } catch (error) {
      console.error('Employee login error:', error);
      if (error.isNetworkError || error.message?.includes('Network Error') || error.code === 'ERR_NETWORK') {
        return {
          success: false,
          error: 'Cannot connect to server. Please ensure the backend server is running.',
        };
      }
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Login failed',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('employeeToken');
    localStorage.removeItem('employee');
    setEmployee(null);
    router.push('/employee/login');
  };

  return (
    <EmployeeAuthContext.Provider value={{ employee, loading, login, logout, checkAuth }}>
      {children}
    </EmployeeAuthContext.Provider>
  );
}

export function useEmployeeAuth() {
  const context = useContext(EmployeeAuthContext);
  if (!context) {
    throw new Error('useEmployeeAuth must be used within EmployeeAuthProvider');
  }
  return context;
}

