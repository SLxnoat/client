import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/apiClient';
import logger from '../utils/logger';

// Create auth context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('authToken') || sessionStorage.getItem('authToken'));

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuthAsync = async () => {
      const storedToken = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');

      if (storedToken) {
        try {
          logger.log('🔍 Checking existing authentication...');
          // Use the apiClient authAPI method
          const currentUser = await authAPI.getCurrentUser();
          setUser(currentUser);
          setToken(storedToken);
          logger.log('✅ Existing auth validated for user:', currentUser.name);
        } catch (error) {
          logger.warn('🚨 Existing auth invalid, clearing token');
          // Clear invalid token
          localStorage.removeItem('authToken');
          sessionStorage.removeItem('authToken');
          setToken(null);
          setUser(null);
        }
      } else {
        logger.log('ℹ️ No stored token found, user not authenticated');
      }

      setLoading(false);
    };

    checkAuthAsync();
  }, []);

  const login = async (email, password, rememberMe = false) => {
    try {
      logger.log('🔐 Attempting login with:', email);
      // Use the apiClient authAPI method
      const response = await authAPI.login(email, password);

      const { token: newToken, user: userData } = response;
      logger.log('✅ Login successful for user:', userData.name);

      // Store token based on rememberMe preference
      if (rememberMe) {
        localStorage.setItem('authToken', newToken);
        sessionStorage.removeItem('authToken'); // Clear session if moving to local
      } else {
        sessionStorage.setItem('authToken', newToken);
        localStorage.removeItem('authToken'); // Clear local if moving to session
      }

      setToken(newToken);
      setUser(userData);

      return { success: true, message: 'Login successful' };
    } catch (error) {
      logger.error('❌ Login failed in AuthContext:', error.response?.data || error.message);
      const message = error.response?.data?.message || 'Login failed';
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      logger.log('👋 Logging out user...');
      // Use the apiClient authAPI method
      await authAPI.logout();
      setUser(null);
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('authToken');
      setToken(null);
      logger.log('✅ Logout successful');
    } catch (error) {
      logger.warn('🏄‍♂️ Logout completed with local token cleanup despite API error');
      // Still clear state even if API call fails
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('authToken');
      setToken(null);
    }
  };

  // Role checking helpers
  const hasRole = (role) => {
    return user?.role === role;
  };

  const isAdmin = () => hasRole('admin');
  const isAccountant = () => hasRole('accountant');
  const isSalesManager = () => hasRole('sales_manager');
  const isOperator = () => hasRole('operator');
  const isLabour = () => hasRole('labour');
  const isWarehouseManager = () => hasRole('warehouse_manager');
  const isDriver = () => hasRole('driver');

  // Feature access helpers based on RBAC
  const canManageUsers = () => isAdmin();
  const canManageFinances = () => isAdmin() || isAccountant();
  const canManageSales = () => isAdmin() || isSalesManager();
  const canViewSales = () => isAdmin() || isSalesManager() || isAccountant();
  const canManageProduction = () => isAdmin() || isOperator();
  const canViewProduction = () => true; // All authenticated users can view
  const canManageHR = () => isAdmin() || isAccountant();
  const canViewHR = () => true; // All authenticated users can view (read-only)
  const canManageWarehouse = () => isAdmin() || isWarehouseManager();
  const canViewWarehouse = () => true; // All authenticated users can view (read-only)
  const canManageDelivery = () => isAdmin() || isDriver();
  const canViewDelivery = () => isAdmin() || isDriver();
  const canManageCustomers = () => isAdmin() || isSalesManager();
  const canViewCustomers = () => true; // All authenticated users can view
  const canCreateInvoices = () => isAdmin() || isSalesManager() || isAccountant();
  const canViewInvoices = () => true; // All authenticated users can view
  const canAdjustStock = () => isAdmin(); // Only admin can adjust stock

  const isAuthenticated = () => !!user && !!token;

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    // Role helpers
    hasRole,
    isAdmin,
    isAccountant,
    isSalesManager,
    isOperator,
    isLabour,
    isWarehouseManager,
    isDriver,
    isAuthenticated,
    // Feature access helpers
    canManageUsers,
    canManageFinances,
    canManageSales,
    canViewSales,
    canManageProduction,
    canViewProduction,
    canManageHR,
    canViewHR,
    canManageWarehouse,
    canViewWarehouse,
    canManageDelivery,
    canViewDelivery,
    canManageCustomers,
    canViewCustomers,
    canCreateInvoices,
    canViewInvoices,
    canAdjustStock
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
