/**
 * Role-Based Menu Configuration
 * Defines navigation menus for each user role
 */

import {
  Dashboard,
  People,
  Inventory,
  Factory,
  ShoppingCart,
  AttachMoney,
  Assignment,
  LocalShipping,
  Business,
  History,
  Build,
  Assessment,
  Warehouse,
  Category,
  SwapHoriz,
  Inventory2,
  Settings,
  AccountBalance,
  Receipt,
  Payment,
  TrendingUp,
  PersonAdd,
  Group,
} from '@mui/icons-material';

/**
 * Menu item structure:
 * {
 *   text: string,
 *   icon: ReactNode,
 *   path: string,
 *   requiredRole?: string | string[], // Optional role requirement
 *   children?: MenuItem[] // Optional nested items
 * }
 */

// Helper function to check if user has required role
const hasRequiredRole = (userRole, requiredRole) => {
  if (!requiredRole) return true;
  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(userRole);
  }
  return requiredRole === userRole;
};

// Get menu items for a specific role
export const getMenuItemsForRole = (userRole) => {
  const allMenuItems = {
    // Admin - Full access to everything
    admin: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      // CORE OPERATIONS SECTION
      {
        text: 'Procurement',
        icon: <LocalShipping />,
        path: '/procurement',
        section: 'CORE OPERATIONS',
      },
      {
        text: 'Production & Stock',
        icon: <Factory />,
        path: '/production',
        children: [
          { text: 'Production Batches', icon: <Factory />, path: '/production' },
          { text: 'Raw Materials', icon: <Inventory />, path: '/inventory?tab=raw' },
          { text: 'Finished Goods', icon: <Inventory />, path: '/inventory?tab=finished' },
          { text: 'Stock Movements', icon: <SwapHoriz />, path: '/inventory-movements' },
        ],
      },
      {
        text: 'Sales & Customers',
        icon: <ShoppingCart />,
        path: '/sales',
        children: [
          { text: 'Sales Orders', icon: <ShoppingCart />, path: '/sales' },
          { text: 'Customers', icon: <Business />, path: '/customers' },
        ],
      },
      // MANAGEMENT SECTION
      {
        text: 'Finance',
        icon: <AttachMoney />,
        path: '/accounting',
        section: 'MANAGEMENT',
        children: [
          { text: 'Accounting', icon: <AccountBalance />, path: '/accounting' },
          { text: 'Payroll', icon: <Assignment />, path: '/payroll' },
        ],
      },
      {
        text: 'Operations',
        icon: <Build />,
        path: '/maintenance',
        children: [
          { text: 'Maintenance', icon: <Build />, path: '/maintenance' },
          { text: 'Storage Bins', icon: <Warehouse />, path: '/storage-bins' },
          { text: 'Products', icon: <Category />, path: '/products' },
          { text: 'Packaging', icon: <Inventory2 />, path: '/packaging' },
        ],
      },
      {
        text: 'Reports',
        icon: <Assessment />,
        path: '/reports',
      },
      // ADMIN SECTION
      {
        text: 'Settings',
        icon: <Settings />,
        path: '/settings',
        section: 'ADMIN',
        requiredRole: 'admin',
        children: [
          { text: 'Mill Settings', icon: <Settings />, path: '/settings' },
          { text: 'Users', icon: <People />, path: '/users' },
          { text: 'Activity Logs', icon: <History />, path: '/activity-logs' },
        ],
      },
    ],

    // Accountant - Finance focus
    accountant: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      {
        text: 'Sales & Customers',
        icon: <ShoppingCart />,
        path: '/sales',
        children: [
          { text: 'Sales Orders', icon: <ShoppingCart />, path: '/sales' },
          { text: 'Customers', icon: <Business />, path: '/customers' },
        ],
      },
      {
        text: 'Finance',
        icon: <AttachMoney />,
        path: '/accounting',
        children: [
          { text: 'Accounting', icon: <AccountBalance />, path: '/accounting' },
          { text: 'Payroll', icon: <Assignment />, path: '/payroll' },
        ],
      },
      {
        text: 'Reports',
        icon: <Assessment />,
        path: '/reports',
      },
    ],

    // Sales Manager - Sales and customer focus
    sales_manager: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      {
        text: 'Sales & Customers',
        icon: <ShoppingCart />,
        path: '/sales',
        children: [
          { text: 'Sales Orders', icon: <ShoppingCart />, path: '/sales' },
          { text: 'Customers', icon: <Business />, path: '/customers' },
        ],
      },
      {
        text: 'Inventory',
        icon: <Inventory />,
        path: '/inventory',
      },
      {
        text: 'Reports',
        icon: <Assessment />,
        path: '/reports',
      },
    ],

    // Operator - Production focus
    operator: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      {
        text: 'Production',
        icon: <Factory />,
        path: '/production',
        children: [
          { text: 'Production Batches', icon: <Factory />, path: '/production' },
          { text: 'Raw Materials', icon: <Inventory />, path: '/inventory?tab=raw' },
        ],
      },
      {
        text: 'Maintenance',
        icon: <Build />,
        path: '/maintenance',
      },
    ],

    // Warehouse Manager - Inventory and warehouse focus
    warehouse_manager: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      {
        text: 'Inventory',
        icon: <Inventory />,
        path: '/inventory',
        children: [
          { text: 'Raw Materials', icon: <Inventory />, path: '/inventory?tab=raw' },
          { text: 'Finished Goods', icon: <Inventory />, path: '/inventory?tab=finished' },
          { text: 'Stock Movements', icon: <SwapHoriz />, path: '/inventory-movements' },
        ],
      },
      {
        text: 'Storage & Packaging',
        icon: <Warehouse />,
        path: '/storage-bins',
        children: [
          { text: 'Storage Bins', icon: <Warehouse />, path: '/storage-bins' },
          { text: 'Products', icon: <Category />, path: '/products' },
          { text: 'Packaging', icon: <Inventory2 />, path: '/packaging' },
        ],
      },
      {
        text: 'Reports',
        icon: <Assessment />,
        path: '/reports',
      },
    ],

    // Driver - Delivery focus only
    driver: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      {
        text: 'Deliveries',
        icon: <LocalShipping />,
        path: '/sales?tab=deliveries',
      },
    ],

    // Labour - Minimal access
    labour: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
      },
      {
        text: 'Production',
        icon: <Factory />,
        path: '/production',
      },
      {
        text: 'Attendance',
        icon: <Assignment />,
        path: '/payroll?tab=attendance',
      },
    ],
  };

  return allMenuItems[userRole] || [];
};

// Get flat menu items (for simple sidebar without nesting)
export const getFlatMenuItemsForRole = (userRole) => {
  const menuItems = getMenuItemsForRole(userRole);

  const flatten = (items) => {
    const result = [];
    items.forEach(item => {
      result.push({ ...item, children: undefined }); // Add parent without children
      if (item.children) {
        result.push(...flatten(item.children)); // Add children
      }
    });
    return result;
  };

  return flatten(menuItems);
};

export default {
  getMenuItemsForRole,
  getFlatMenuItemsForRole,
  hasRequiredRole,
};

