import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const parseJWT = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Failed to parse JWT:', error);
      return null;
    }
  };

  const isTokenValid = (token) => {
    if (!token) return false;
    
    const payload = parseJWT(token);
    if (!payload) return false;
    
    const currentTime = Date.now() / 1000;
    return payload.exp > currentTime;
  };

  const getUserRoles = (token) => {
    const payload = parseJWT(token);
    return payload?.roles || [];
  };

  const hasAdminRole = (roles) => {
    if (!Array.isArray(roles)) return false;
    return roles.some(role => role?.name?.toUpperCase() === 'ADMIN');
  };



  const login = async (username, password) => {
    try {
      const response = await apiService.login(username, password);
      if (response?.token && response?.userDTO) {
        // ✅ Use roles from the backend's userDTO, not the token
        const roles = response.userDTO.roles || [];
        const userData = {
          id: response.userDTO.id,
          username: response.userDTO.username,
          token: response.token,
          roles,
          isAdmin: hasAdminRole(response.userDTO.roles)
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));

        return userData;
      }
      throw new Error('Invalid response from server');
    } catch (error) {
      throw error;
    }
  };


  const register = async (userData) => {
    try {
      await apiService.register(userData);
      // After successful registration, automatically log in
      return await login(userData.username, userData.password);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    apiService.removeToken();
    setUser(null);
  };

  const checkAuth = () => {
    const token = apiService.getToken();
    const storedUser = localStorage.getItem('user');

    if (token && isTokenValid(token) && storedUser) {
      const userFromStorage = JSON.parse(storedUser);

      // roles are already stored on userFromStorage
      setUser({
        ...userFromStorage,
        token,
        isAdmin: hasAdminRole(userFromStorage.roles),
      });
    } else {
      apiService.removeToken();
      localStorage.removeItem('user');
      setUser(null);
    }

    setLoading(false);
  };



  useEffect(() => {
    checkAuth();
  }, []);

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.isAdmin || false
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};