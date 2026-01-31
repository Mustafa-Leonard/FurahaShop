import React, { useState, useEffect, createContext } from 'react';
import API from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
      const token = localStorage.getItem('authToken') || localStorage.getItem('token');
      if (token) {
        console.log('Token found, fetching user data...');
        const userData = await API.getCurrentUser();
        console.log('User data fetched:', userData);
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
      } catch (err) {
        console.error('Auth check failed:', err);
        localStorage.removeItem('authToken');
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);
      console.log('Attempting login with:', email);
      const response = await API.login({ email, password });
      console.log('Login response:', response);
      
      // Save the token
      if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('token', response.token); // Also save as 'token' for compatibility
        console.log('Token saved:', response.token.substring(0, 10) + '...');
      }
      
      // Set user data from response
      if (response.user) {
        setUser(response.user);
        console.log('User set from response');
      }
      
      setIsAuthenticated(true);
      
      // Fetch fresh user data to ensure sync
      try {
        const userData = await API.getCurrentUser();
        setUser(userData);
        console.log('Fresh user data fetched');
      } catch (err) {
        console.warn('Could not fetch fresh user data:', err);
      }
      
      return response;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      setError(errorMsg);
      setIsAuthenticated(false);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    try {
      setError(null);
      setLoading(true);
      const response = await API.register(data);
      // Assuming register returns token and user
      if (response.token) {
        localStorage.setItem('authToken', response.token);
        localStorage.setItem('token', response.token); // Also save as 'token' for compatibility
        setUser(response.user || data);
        setIsAuthenticated(true);
        
        // Fetch fresh user data to ensure sync
        try {
          const userData = await API.getCurrentUser();
          setUser(userData);
        } catch (err) {
          console.warn('Could not fetch fresh user data:', err);
        }
      }
      return response;
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Registration failed. Please check your information.';
      setError(errorMsg);
      setIsAuthenticated(false);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await API.logout();
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
