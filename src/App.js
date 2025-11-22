import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, CircularProgress } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import ProtectedRoute, { PublicRoute } from './components/auth/ProtectedRoute';

// Enhanced theme
import theme from './theme/theme';

import { ToastProvider } from './contexts/ToastContext';
import ErrorBoundary from './components/common/ErrorBoundary';

// Lazy load all page components for code splitting
const Login = React.lazy(() => import('./pages/Login'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const Procurement = React.lazy(() => import('./pages/Procurement'));
const Production = React.lazy(() => import('./pages/Production'));
const Inventory = React.lazy(() => import('./pages/Inventory'));
const Sales = React.lazy(() => import('./pages/Sales'));
const Accounting = React.lazy(() => import('./pages/Accounting'));
const Payroll = React.lazy(() => import('./pages/Payroll'));
const UserManagement = React.lazy(() => import('./pages/UserManagement'));
const Customers = React.lazy(() => import('./pages/Customers'));
const ActivityLogs = React.lazy(() => import('./pages/ActivityLogs'));
const Maintenance = React.lazy(() => import('./pages/Maintenance'));
const Reports = React.lazy(() => import('./pages/Reports'));
const Pricing = React.lazy(() => import('./pages/Pricing'));
const StorageBins = React.lazy(() => import('./pages/StorageBins'));
const Products = React.lazy(() => import('./pages/Products'));
const InventoryMovements = React.lazy(() => import('./pages/InventoryMovements'));
const Packaging = React.lazy(() => import('./pages/Packaging'));
const Settings = React.lazy(() => import('./pages/Settings'));

// Loading fallback component
const Loading = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
    }}
  >
    <CircularProgress />
  </Box>
);



function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ToastProvider>
          <AuthProvider>
            <Router>
              <Suspense fallback={<Loading />}>
                <Routes>
                  {/* Public routes */}
                  <Route
                    path="/login"
                    element={
                      <PublicRoute>
                        <Login />
                      </PublicRoute>
                    }
                  />

                  {/* Protected routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <AdminDashboard />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/procurement"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Procurement />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/production"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Production />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/inventory"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Inventory />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/sales"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Sales />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/accounting"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Accounting />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/payroll"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Payroll />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/users"
                    element={
                      <ProtectedRoute requiredRoles={['admin']}>
                        <Layout>
                          <UserManagement />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/customers"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Customers />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/maintenance"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Maintenance />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/reports"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Reports />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/pricing"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Pricing />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/activity-logs"
                    element={
                      <ProtectedRoute requiredRoles={['admin']}>
                        <Layout>
                          <ActivityLogs />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/storage-bins"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <StorageBins />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/products"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Products />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/inventory-movements"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <InventoryMovements />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/packaging"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Packaging />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute requiredRoles={['admin']}>
                        <Layout>
                          <Settings />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Default redirect */}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Suspense>
            </Router>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
