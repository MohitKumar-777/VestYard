// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from './services/api';

export const AuthContext = createContext(null);  // Initialize with null

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.checkAuth();
      if (response.success) {
        setUser(response.data);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      // User is not authenticated, which is fine
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      if (response.message === 'Login successful') {
        setUser(response.user);
        return { success: true, user: response.user };
      }
      return { success: false, message: response.message };
    } catch (error) {
      console.error('Login failed:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await authAPI.signup(userData);
      if (response.message === 'User created successfully') {
        return { success: true, user: response.user };
      }
      return { success: false, message: response.message };
    } catch (error) {
      console.error('Signup failed:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Signup failed' 
      };
    }
  };

  const sendOTP = async (email, context) => {
    try {
      const response = await authAPI.sendOTP(email, context);
      return { success: true, signupToken: response.signupToken };
    } catch (error) {
      console.error('Send OTP failed:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to send OTP' 
      };
    }
  };

  const verifyOTP = async (email, otp, signupToken) => {
    try {
      const response = await authAPI.verifyOTP(email, otp, signupToken);
      return { success: true, token: response.token };
    } catch (error) {
      console.error('Verify OTP failed:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'OTP verification failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
    }
  };

  const googleLogin = () => {
    authAPI.googleAuth();
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      signup, 
      sendOTP, 
      verifyOTP, 
      logout, 
      googleLogin, 
      loading,
      checkAuth 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};