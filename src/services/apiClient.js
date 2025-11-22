import axios from 'axios';
import logger from '../utils/logger';

// Create axios instance with base configuration
const apiClient = axios.create({
  // Use environment variable with fallback to localhost:5000
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1',

  // Set default headers
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // CSRF protection
    'X-Content-Type-Options': 'nosniff',   // Prevent MIME sniffing
  },

  // Timeout for requests
  timeout: 10000, // 10 seconds

  // Enable credentials for cookies (if used)
  // Enable credentials for cookies (if used)
  // withCredentials: true,
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      logger.debug('🗝️ Added auth token to request');
    } else {
      logger.debug('🕳️ No auth token found, request will be unauthenticated');
    }
    return config;
  },
  (error) => {
    logger.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    // Log successful API responses
    if (process.env.NODE_ENV === 'development') {
      logger.debug(`✅ API ${response.config.method?.toUpperCase()} ${response.status}`);
    }
    return response;
  },
  (error) => {
    if (process.env.NODE_ENV === 'development') {
      logger.error('❌ API Response Error:', {
        url: error.config?.url,
        method: error.config?.method?.toUpperCase(),
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
      });
    } else {
      // In production, log only generic message
      logger.error('API Error:', error.response?.data?.message || 'An unexpected error occurred');
    }

    // Handle specific HTTP error codes
    if (error.response?.status === 401) {
      logger.warn('🚪 Authentication error - token might be expired');
      // Clear invalid token
      localStorage.removeItem('authToken');
      // Redirect is handled by AuthContext
    } else if (error.response?.status === 403) {
      logger.warn('🚫 Forbidden - user lacks permissions');
    } else if (error.response?.status >= 500) {
      logger.error('🔥 Server error - please check backend');
    }

    return Promise.reject(error);
  }
);

// Auth API methods
export const authAPI = {
  login: async (email, password) => {
    try {
      logger.log('📡 Making login request...');
      const response = await apiClient.post('/auth/login', { email, password });

      // Token storage is now handled by AuthContext based on 'Remember Me' preference
      if (response.data.token) {
        logger.log('✅ Login successful, token received');
      }

      return response.data;
    } catch (error) {
      logger.error('❌ Login failed:', error.response?.data || error.message);
      throw error;
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      logger.warn('Logout API call failed, but clearing local token anyway');
    } finally {
      // Always clear the token locally, regardless of API call success
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('authToken');
      logger.log('🗑️ Auth token cleared from storage');
    }
  },

  getCurrentUser: async () => {
    try {
      logger.log('👤 Fetching current user...');
      const response = await apiClient.get('/auth/me');
      logger.log('✅ Current user fetched:', response.data.user.name);
      return response.data.user;
    } catch (error) {
      logger.error('❌ Failed to get current user:', error.response?.data || error.message);
      throw error;
    }
  },

  changePassword: async (data) => {
    return await apiClient.put('/auth/change-password', data);
  },

  resetUserPassword: async (userId, newPassword) => {
    try {
      const response = await apiClient.post('/auth/reset-password', { userId, newPassword });
      return response.data;
    } catch (error) {
      console.error('Reset password failed:', error);
      throw error;
    }
  },

  register: async (userData) => {
    return await apiClient.post('/auth/register', userData);
  },
};

// Users API methods
export const usersAPI = {
  getUsers: async (params = {}) => {
    return await apiClient.get('/users', { params });
  },

  getUserById: async (id) => {
    return await apiClient.get(`/users/${id}`);
  },

  createUser: async (userData) => {
    return await apiClient.post('/users', userData);
  },

  updateUser: async (id, userData) => {
    return await apiClient.put(`/users/${id}`, userData);
  },

  deleteUser: async (id) => {
    return await apiClient.delete(`/users/${id}`);
  },

  getUserStats: async () => {
    return await apiClient.get('/users/statistics');
  },
};

// Generic API methods
export const api = {
  get: (url, config = {}) => apiClient.get(url, config),
  post: (url, data = {}, config = {}) => apiClient.post(url, data, config),
  put: (url, data = {}, config = {}) => apiClient.put(url, data, config),
  patch: (url, data = {}, config = {}) => apiClient.patch(url, data, config),
  delete: (url, config = {}) => apiClient.delete(url, config),
};

export const suppliersAPI = {
  getAll: (params) => apiClient.get('/suppliers', { params }),
  getById: (id) => apiClient.get(`/suppliers/${id}`),
  create: (data) => apiClient.post('/suppliers', data),
  update: (id, data) => apiClient.put(`/suppliers/${id}`, data),
  delete: (id) => apiClient.delete(`/suppliers/${id}`),
};

export const purchasesAPI = {
  getAll: (params) => apiClient.get('/purchases', { params }),
  getById: (id) => apiClient.get(`/purchases/${id}`),
  create: (data) => apiClient.post('/purchases', data),
  update: (id, data) => apiClient.put(`/purchases/${id}`, data),
  updateStatus: (id, status) => apiClient.patch(`/purchases/${id}/status`, { status }),
  getSummary: () => apiClient.get('/purchases/summary'),
};

export const productionAPI = {
  getAllBatches: (params) => apiClient.get('/production/batches', { params }),
  getBatchById: (id) => apiClient.get(`/production/batches/${id}`),
  createBatch: (data) => apiClient.post('/production/batches', data),
  updateBatch: (id, data) => apiClient.put(`/production/batches/${id}`, data),
  completeBatch: (id, data) => apiClient.post(`/production/batches/${id}/complete`, data),
  delete: (id) => apiClient.delete(`/production/batches/${id}`),
};

export const inventoryAPI = {
  // Raw Materials
  getRawMaterials: () => apiClient.get('/inventory/raw-materials'),
  createRawMaterial: (data) => apiClient.post('/inventory/raw-materials', data),
  updateRawMaterial: (id, data) => apiClient.put(`/inventory/raw-materials/${id}`, data),
  deleteRawMaterial: (id) => apiClient.delete(`/inventory/raw-materials/${id}`),
  adjustRawMaterialStock: (id, data) => apiClient.patch(`/inventory/raw-materials/${id}/adjust-stock`, data),

  // Finished Goods
  getFinishedGoods: () => apiClient.get('/inventory/finished-goods'),
  createFinishedGood: (data) => apiClient.post('/inventory/finished-goods', data),
  updateFinishedGood: (id, data) => apiClient.put(`/inventory/finished-goods/${id}`, data),
  deleteFinishedGood: (id) => apiClient.delete(`/inventory/finished-goods/${id}`),
  adjustFinishedGoodStock: (id, data) => apiClient.patch(`/inventory/finished-goods/${id}/adjust-stock`, data),

  // Summary & Alerts
  getSummary: () => apiClient.get('/inventory/summary'),
  getLowStockAlerts: () => apiClient.get('/inventory/low-stock-alerts'),
};

export const salesAPI = {
  // Orders
  getOrders: () => apiClient.get('/sales/orders'),
  getOrderById: (id) => apiClient.get(`/sales/orders/${id}`),
  createOrder: (data) => apiClient.post('/sales/orders', data),
  updateOrder: (id, data) => apiClient.put(`/sales/orders/${id}`, data),
  updateOrderStatus: (id, status) => apiClient.patch(`/sales/orders/${id}/status`, { status }),

  // Invoices
  getInvoices: () => apiClient.get('/sales/invoices'),
  createInvoice: (data) => apiClient.post('/sales/invoices', data),
};

export const accountingAPI = {
  // Invoice Management
  getInvoices: (params) => apiClient.get('/accounting/invoices', { params }),
  getInvoiceById: (id) => apiClient.get(`/accounting/invoices/${id}`),
  editInvoice: (id, data) => apiClient.put(`/accounting/invoices/${id}`, data),
  cancelInvoice: (id, data = {}) => apiClient.patch(`/accounting/invoices/${id}/cancel`, data),
  recordInvoicePayment: (id, data) => apiClient.post(`/accounting/invoices/${id}/payments`, data),

  // Payment Management
  getCustomerPayments: (params) => apiClient.get('/accounting/payments/customers', { params }),
  getCustomerBalances: () => apiClient.get('/accounting/balances/customers'),
  approveOutstandingSettlement: (data) => apiClient.post('/accounting/settlements/approve', data),

  // Expense Management
  getExpenses: (params) => apiClient.get('/accounting/expenses', { params }),
  getExpenseById: (id) => apiClient.get(`/accounting/expenses/${id}`),
  createExpense: (data) => apiClient.post('/accounting/expenses', data),
  updateExpense: (id, data) => apiClient.put(`/accounting/expenses/${id}`, data),
  deleteExpense: (id) => apiClient.delete(`/accounting/expenses/${id}`),
  getExpenseSummary: (params) => apiClient.get('/accounting/expenses/summary', { params }),

  // Purchase Management
  addPurchaseCosts: (id, data) => apiClient.put(`/accounting/purchases/${id}/costs`, data),

  // Cashflow Management
  recordCashTransaction: (data) => apiClient.post('/accounting/cashflow/transactions', data),
  getCashBalance: () => apiClient.get('/accounting/cashflow/balance'),

  // Financial Dashboard
  getFinancialOverview: (params) => apiClient.get('/accounting/dashboard/financial', { params }),

  // Loan & Liability Tracking
  recordLoan: (data) => apiClient.post('/accounting/loans', data),
  recordLoanPayment: (id, data) => apiClient.post(`/accounting/loans/${id}/payments`, data),
  getLoanSummary: () => apiClient.get('/accounting/loans/summary'),
  recordAssetPurchase: (data) => apiClient.post('/accounting/assets', data),

  // Profit & Cost Analysis
  getCostPerKgAnalysis: (params) => apiClient.get('/accounting/analysis/cost-per-kg', { params }),
  getProfitByProduct: (params) => apiClient.get('/accounting/analysis/profit-by-product', { params }),

  // Financial Reports
  getDetailedSalesReport: (params) => apiClient.get('/accounting/reports/sales', { params }),
  getExpenseBreakdownReport: (params) => apiClient.get('/accounting/reports/expenses', { params }),
  getProfitabilityReport: (params) => apiClient.get('/accounting/reports/profitability', { params }),

  // Audit & Verification
  auditStockSales: (params) => apiClient.get('/accounting/audit/stock-sales', { params }),

  // Customer & Supplier Accounts
  updateCustomerCreditLimit: (id, data) => apiClient.put(`/accounting/customers/${id}/credit-limit`, data),
  getCustomerTransactionHistory: (id) => apiClient.get(`/accounting/customers/${id}/transactions`),
  sendPaymentReminder: (id, data) => apiClient.post(`/accounting/customers/${id}/reminders`, data),
};

export const payrollAPI = {
  // Attendance
  getAttendance: (params) => apiClient.get('/payroll/attendance', { params }),
  markAttendance: (data) => apiClient.post('/payroll/attendance', data),

  // Payslips
  getPayslips: (params) => apiClient.get('/payroll/payslips', { params }),
  generatePayslip: (data) => apiClient.post('/payroll/payslips', data),
  markPayslipPaid: (id, data) => apiClient.patch(`/payroll/payslips/${id}/pay`, data),
  getPayrollSummary: (params) => apiClient.get('/payroll/payslips/summary', { params }),

  // Additional payroll functions for accountant
  calculateOwnerSalary: (data) => apiClient.post('/payroll/owner-salary', data),
  calculateDriverSalary: (data) => apiClient.post('/payroll/driver-salary', data),
  recordSalaryAdvance: (data) => apiClient.post('/payroll/advances', data),
  getSalaryAdvances: (params) => apiClient.get('/payroll/advances', { params }),
};

export const dashboardAPI = {
  getOverview: () => apiClient.get('/dashboard/overview'),
  getProductionStats: (params) => apiClient.get('/dashboard/production-stats', { params }),
  getSalesStats: (params) => apiClient.get('/dashboard/sales-stats', { params }),
  getInventoryStatus: () => apiClient.get('/dashboard/inventory-status'),
  getFinancialSummary: (params) => apiClient.get('/dashboard/financial-summary', { params }),
};

export const notificationsAPI = {
  getNotifications: (params) => apiClient.get('/notifications', { params }),
  markAsRead: (id) => apiClient.patch(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.patch('/notifications/read-all'),
  deleteNotification: (id) => apiClient.delete(`/notifications/${id}`),
  clearRead: () => apiClient.delete('/notifications/clear-read'),
};

export const settingsAPI = {
  getMillSettings: () => apiClient.get('/settings/mill'),
  updateMillSettings: (data) => apiClient.put('/settings/mill', data),
};

export const customersAPI = {
  getCustomers: (params) => apiClient.get('/customers', { params }),
  getCustomer: (id) => apiClient.get(`/customers/${id}`),
  createCustomer: (data) => apiClient.post('/customers', data),
  updateCustomer: (id, data) => apiClient.put(`/customers/${id}`, data),
  deleteCustomer: (id) => apiClient.delete(`/customers/${id}`),
  getCustomerStats: () => apiClient.get('/customers/stats'),
  getOutstandingCustomers: () => apiClient.get('/customers/outstanding'),
};

export const activityLogsAPI = {
  getActivityLogs: (params) => apiClient.get('/activityLogs', { params }),
  getActivityStats: () => apiClient.get('/activityLogs/stats'),
  deleteOldLogs: (days) => apiClient.delete('/activityLogs/cleanup', { data: { days } }),
};

export const maintenanceAPI = {
  getMachines: (params) => apiClient.get('/maintenance/machines', { params }),
  createMachine: (data) => apiClient.post('/maintenance/machines', data),
  updateMachine: (id, data) => apiClient.put(`/maintenance/machines/${id}`, data),
  getMaintenanceLogs: (params) => apiClient.get('/maintenance/logs', { params }),
  createMaintenanceLog: (data) => apiClient.post('/maintenance/logs', data),
  getMachineStats: () => apiClient.get('/maintenance/stats'),
};

export const reportsAPI = {
  getDailyProduction: (params) => apiClient.get('/reports/daily-production', { params }),
  getStockMovement: (params) => apiClient.get('/reports/stock-movement', { params }),
  getProfitLoss: (params) => apiClient.get('/reports/profit-loss', { params }),
  getCustomerOutstanding: () => apiClient.get('/reports/customer-outstanding'),
  getMachinePerformance: () => apiClient.get('/reports/machine-performance'),
  getAttendance: (params) => apiClient.get('/reports/attendance', { params }),
  getSummary: () => apiClient.get('/reports/summary'),
  getMillEconomics: (params) => apiClient.get('/reports/mill-economics', { params }),
};

export const pricingAPI = {
  getPricings: (params) => apiClient.get('/pricing', { params }),
  getCurrentPrice: (productId) => apiClient.get(`/pricing/current/${productId}`),
  createPricing: (data) => apiClient.post('/pricing', data),
  updatePricing: (id, data) => apiClient.put(`/pricing/${id}`, data),
  deletePricing: (id) => apiClient.delete(`/pricing/${id}`),
  getPriceHistory: (productId) => apiClient.get(`/pricing/history/${productId}`),
};

// Storage Bins API
export const storageBinsAPI = {
  getStorageBins: (params) => apiClient.get('/storage-bins', { params }),
  getStorageBinById: (id) => apiClient.get(`/storage-bins/${id}`),
  createStorageBin: (data) => apiClient.post('/storage-bins', data),
  updateStorageBin: (id, data) => apiClient.put(`/storage-bins/${id}`, data),
  deleteStorageBin: (id) => apiClient.delete(`/storage-bins/${id}`),
  getStorageSummary: () => apiClient.get('/storage-bins/summary'),
  findAvailableBins: (params) => apiClient.get('/storage-bins/available', { params }),
};

// Products API
export const productsAPI = {
  getProducts: (params) => apiClient.get('/products', { params }),
  getProductById: (id) => apiClient.get(`/products/${id}`),
  createProduct: (data) => apiClient.post('/products', data),
  updateProduct: (id, data) => apiClient.put(`/products/${id}`, data),
  deleteProduct: (id) => apiClient.delete(`/products/${id}`),
  getProductsByCategory: (category) => apiClient.get(`/products/category/${category}`),
};

// Inventory Movements API
export const inventoryMovementsAPI = {
  getMovements: (params) => apiClient.get('/inventory-movements', { params }),
  getProductHistory: (productId, params) => apiClient.get(`/inventory-movements/product/${productId}/history`, { params }),
  getStockBalance: (productId, params) => apiClient.get(`/inventory-movements/product/${productId}/balance`, { params }),
  getMovementsByRef: (refType, refId) => apiClient.get(`/inventory-movements/ref/${refType}/${refId}`),
  getMovementSummary: (params) => apiClient.get('/inventory-movements/summary', { params }),
  createAdjustment: (data) => apiClient.post('/inventory-movements/adjust', data),
};

// Packaging API
export const packagingAPI = {
  getPackaging: (params) => apiClient.get('/packaging', { params }),
  getPackagingById: (id) => apiClient.get(`/packaging/${id}`),
  createPackaging: (data) => apiClient.post('/packaging', data),
  updatePackaging: (id, data) => apiClient.put(`/packaging/${id}`, data),
  deletePackaging: (id) => apiClient.delete(`/packaging/${id}`),
  getPackagingByType: (type) => apiClient.get(`/packaging/type/${type}`),
  getLowStockPackaging: () => apiClient.get('/packaging/low-stock'),
  getPackagingSummary: () => apiClient.get('/packaging/summary'),
  addPackagingStock: (id, data) => apiClient.post(`/packaging/${id}/add-stock`, data),
  removePackagingStock: (id, data) => apiClient.post(`/packaging/${id}/remove-stock`, data),
};

export default apiClient;
