import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';

// Loading spinner component
const LoadingSpinner = () => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      gap: 2
    }}
  >
    <CircularProgress size={50} />
    <Typography variant="h6" color="text.secondary">
      Loading Rice Mill Management System...
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Please wait while we verify your authentication
    </Typography>
  </Box>
);

// Public Route component - redirects to dashboard if already authenticated
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return !isAuthenticated() ? children : <Navigate to="/dashboard" replace />;
};

// Protected Route component - requires authentication
const ProtectedRoute = ({ children, requiredRoles = null }) => {
  const { isAuthenticated, loading, user, hasRole } = useAuth();
  const location = useLocation();

  console.debug('🔒 ProtectedRoute check:', {
    pathname: location.pathname,
    isAuthenticated,
    loading,
    user: user?.name,
    userRole: user?.role,
    requiredRoles
  });

  // Show loading spinner while checking authentication
  if (loading) {
    console.debug('⏳ ProtectedRoute: Auth check in progress...');
    return <LoadingSpinner />;
  }

  // If not authenticated, redirect to login with return URL
  if (!isAuthenticated()) {
    console.debug('🚫 ProtectedRoute: User not authenticated, redirecting to login');
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Check role requirements if specified
  if (requiredRoles) {
    const hasRequiredRole = Array.isArray(requiredRoles)
      ? requiredRoles.some(role => hasRole(role))
      : hasRole(requiredRoles);

    if (!hasRequiredRole) {
      console.debug('🚫 ProtectedRoute: User lacks required role, redirecting to dashboard');
      // Redirect to dashboard (or 403 page) but don't allow access
      return <Navigate to="/dashboard" replace />;
    }
  }

  console.debug('✅ ProtectedRoute: Access granted');
  return children;
};

// Admin-only route component
export const AdminRoute = ({ children }) => {
  console.debug('👑 AdminRoute: Checking admin access');
  return (
    <ProtectedRoute requiredRoles="admin">
      {children}
    </ProtectedRoute>
  );
};

// Finance route component (admin + accountant)
export const FinanceRoute = ({ children }) => {
  console.debug('💰 FinanceRoute: Checking finance access');
  return (
    <ProtectedRoute requiredRoles={['admin', 'accountant']}>
      {children}
    </ProtectedRoute>
  );
};

// Sales route component (admin + accountant + sales_manager)
export const SalesRoute = ({ children }) => {
  console.debug('🛒 SalesRoute: Checking sales access');
  return (
    <ProtectedRoute requiredRoles={['admin', 'accountant', 'sales_manager']}>
      {children}
    </ProtectedRoute>
  );
};

// Production route component (admin + operator)
export const ProductionRoute = ({ children }) => {
  console.debug('⚙️ ProductionRoute: Checking production access');
  return (
    <ProtectedRoute requiredRoles={['admin', 'operator']}>
      {children}
    </ProtectedRoute>
  );
};

// HR route component (admin + accountant)
export const HRRoute = ({ children }) => {
  console.debug('👥 HRRoute: Checking HR access');
  return (
    <ProtectedRoute requiredRoles={['admin', 'accountant']}>
      {children}
    </ProtectedRoute>
  );
};

export default ProtectedRoute;
