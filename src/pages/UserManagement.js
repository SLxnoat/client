import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Typography,
  Box,
  Button,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Tooltip,
  Stack,
  InputAdornment,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Group as GroupIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { usersAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, StatCard, EnhancedTable, LoadingState, EmptyState, ActionButton, ExportMenu } from '../components/common';
import PageWrapper from '../components/layout/PageWrapper';
import { exportUsersToPDF, exportUsersToExcel } from '../utils/exportUtils';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Administrator' },
  { value: 'accountant', label: 'Accountant' },
  { value: 'sales_manager', label: 'Sales Manager' },
  { value: 'operator', label: 'Operator' },
  { value: 'warehouse_manager', label: 'Warehouse Manager' },
  { value: 'driver', label: 'Driver' },
  { value: 'labour', label: 'Labour' },
];

const STATUS_FILTERS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const roleColor = {
  admin: 'error',
  accountant: 'primary',
  sales_manager: 'secondary',
  operator: 'info',
  warehouse_manager: 'warning',
  driver: 'success',
  labour: 'default',
};

const UserManagement = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user: currentUser } = useAuth();
  const canManageUsers = currentUser?.role === 'admin';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null });
  const [lastSynced, setLastSynced] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'operator',
    status: 'active',
    phone: '',
  });

  const fetchUsers = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError('');
        } else {
          setRefreshing(true);
        }
        const response = await usersAPI.getUsers();
        if (response.data?.users) {
          setUsers(response.data.users);
          setLastSynced(new Date());
        }
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setError('Failed to load users. Please try again.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchUsers();
  }, [fetchUsers, isAuthenticated, navigate]);

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'operator',
      status: 'active',
      phone: '',
    });
  };

  const handleCreateUser = async () => {
    try {
      setError('');
      await usersAPI.createUser(formData);
      setFormOpen(false);
      resetForm();
      await fetchUsers();
    } catch (err) {
      console.error('Failed to create user:', err);
      setError(err.response?.data?.error || 'Failed to create user. Please try again.');
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    try {
      setError('');
      const updatePayload = { ...formData };
      if (!updatePayload.password) {
        delete updatePayload.password;
      }
      await usersAPI.updateUser(editingUser._id, updatePayload);
      setFormOpen(false);
      setEditingUser(null);
      resetForm();
      await fetchUsers();
    } catch (err) {
      console.error('Failed to update user:', err);
      setError(err.response?.data?.error || 'Failed to update user. Please try again.');
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteDialog.user) return;
    try {
      setError('');
      await usersAPI.deleteUser(deleteDialog.user._id);
      setDeleteDialog({ open: false, user: null });
      await fetchUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
      setError(err.response?.data?.error || 'Failed to delete user. Please try again.');
    }
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
      phone: user.phone || '',
    });
    setFormOpen(true);
  };

  const handleAddClick = () => {
    setEditingUser(null);
    resetForm();
    setFormOpen(true);
  };

  const filteredUsers = useMemo(() => {
    return users
      .filter((user) => {
        if (filterRole === 'all') return true;
        return user.role === filterRole;
      })
      .filter((user) => {
        if (filterStatus === 'all') return true;
        return user.status === filterStatus;
      })
      .filter((user) => {
        if (!searchTerm) return true;
        const value = searchTerm.toLowerCase();
        return (
          user.name?.toLowerCase().includes(value) ||
          user.email?.toLowerCase().includes(value) ||
          user.role?.toLowerCase().includes(value)
        );
      });
  }, [users, filterRole, filterStatus, searchTerm]);

  const stats = useMemo(() => {
    const active = users.filter((u) => u.status === 'active').length;
    const inactive = users.filter((u) => u.status !== 'active').length;
    return { total: users.length, active, inactive };
  }, [users]);

  const roleDistribution = useMemo(() => {
    return ROLE_OPTIONS.map((role) => ({
      ...role,
      count: users.filter((u) => u.role === role.value).length,
    }));
  }, [users]);

  const headerMeta = [
    { label: 'Total users', value: stats.total },
    { label: 'Active', value: stats.active, color: 'success' },
    { label: 'Last sync', value: lastSynced ? lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending' },
  ];

  const columns = useMemo(
    () => [
      {
        field: 'name',
        label: 'User',
        render: (_, row) => (
          <Box>
            <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.email}
            </Typography>
          </Box>
        ),
      },
      {
        field: 'phone',
        label: 'Contact',
        render: (value) => (
          <Typography variant="body2" color={value ? 'text.primary' : 'text.secondary'}>
            {value || 'No phone'}
          </Typography>
        ),
      },
      {
        field: 'role',
        label: 'Role',
        render: (value) => (
          <Chip label={ROLE_OPTIONS.find((r) => r.value === value)?.label || value} color={roleColor[value] || 'default'} size="small" />
        ),
      },
      {
        field: 'status',
        label: 'Status',
        render: (value) => <Chip label={value} color={value === 'active' ? 'success' : 'default'} size="small" />,
      },
      {
        field: 'actions',
        label: 'Actions',
        align: 'right',
        render: (_, row) =>
          canManageUsers ? (
            <Box>
              <Tooltip title="Edit user">
                <IconButton size="small" onClick={() => handleEditClick(row)}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title={row._id === currentUser?._id ? 'You cannot delete yourself' : 'Delete user'}>
                <span>
                  <IconButton
                    size="small"
                    color="error"
                    disabled={row._id === currentUser?._id}
                    onClick={() => setDeleteDialog({ open: true, user: row })}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              —
            </Typography>
          ),
      },
    ],
    [canManageUsers, currentUser]
  );

  const handleExportPDF = () => exportUsersToPDF(filteredUsers);
  const handleExportExcel = () => exportUsersToExcel(filteredUsers);

  const headerActions = [
    <ActionButton
      key="refresh"
      label={refreshing ? 'Refreshing...' : 'Refresh'}
      icon={<RefreshIcon />}
      loading={refreshing}
      variant="outlined"
      onClick={() => fetchUsers({ silent: true })}
    />,
    <ExportMenu key="export" onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} disabled={!users.length} />,
    canManageUsers && (
      <ActionButton key="add" label="Add User" icon={<AddIcon />} onClick={handleAddClick} color="primary" disabled={!canManageUsers} />
    ),
  ].filter(Boolean);

  if (loading) {
    return <LoadingState message="Loading users..." fullScreen />;
  }

  return (
    <PageWrapper sx={{ py: 0 }}>
      <PageHeader
        title="User Management"
        subtitle="Control system access, roles, and onboarding"
        icon={GroupIcon}
        meta={headerMeta}
        actions={headerActions}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!canManageUsers && (
        <Alert severity="info" sx={{ mb: 3 }}>
          You are viewing users in read-only mode. Only administrators can create or update accounts.
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 1 }}>
        {[
          {
            key: 'total',
            title: 'Total Users',
            value: stats.total,
            subtitle: `${stats.active} active / ${stats.inactive} inactive`,
          },
          {
            key: 'admin',
            title: 'Admins',
            value: roleDistribution.find((r) => r.value === 'admin')?.count || 0,
            subtitle: 'System administrators',
            color: 'error',
          },
          {
            key: 'warehouse',
            title: 'Ops & Warehouse',
            value:
              (roleDistribution.find((r) => r.value === 'warehouse_manager')?.count || 0) +
              (roleDistribution.find((r) => r.value === 'operator')?.count || 0),
            subtitle: 'Warehouse + operators',
            color: 'warning',
          },
          {
            key: 'drivers',
            title: 'Drivers',
            value: roleDistribution.find((r) => r.value === 'driver')?.count || 0,
            subtitle: 'Delivery fleet',
            color: 'success',
          },
        ].map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.key}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            placeholder="Search by name, email, or role"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            size="small"
          />
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {['all', ...ROLE_OPTIONS.map((role) => role.value)].map((roleValue) => {
              const label =
                roleValue === 'all' ? `All roles (${users.length})` : `${ROLE_OPTIONS.find((r) => r.value === roleValue)?.label || roleValue}`;
              return (
                <Chip
                  key={roleValue}
                  label={label}
                  color={filterRole === roleValue ? 'primary' : 'default'}
                  variant={filterRole === roleValue ? 'filled' : 'outlined'}
                  onClick={() => setFilterRole(roleValue)}
                />
              );
            })}
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {STATUS_FILTERS.map((status) => (
              <Chip
                key={status.value}
                label={status.label}
                color={filterStatus === status.value ? 'secondary' : 'default'}
                variant={filterStatus === status.value ? 'filled' : 'outlined'}
                onClick={() => setFilterStatus(status.value)}
              />
            ))}
          </Stack>
        </Stack>
      </Paper>

      {filteredUsers.length === 0 ? (
        <EmptyState
          title="No users found"
          message="Try adjusting your filters or add a new user."
          action={
            canManageUsers
              ? {
                  label: 'Add User',
                  onClick: handleAddClick,
                }
              : undefined
          }
        />
      ) : (
        <EnhancedTable columns={columns} data={filteredUsers} />
      )}

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Name" fullWidth value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <TextField label="Phone (optional)" fullWidth value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            <TextField
              label={editingUser ? 'Password (leave blank to keep unchanged)' : 'Password'}
              type="password"
              fullWidth
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!editingUser}
              helperText={editingUser ? 'Only enter a password if you want to change it' : ''}
            />
            <TextField label="Role" select fullWidth value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} required>
              {ROLE_OPTIONS.map((role) => (
                <MenuItem key={role.value} value={role.value}>
                  {role.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Status"
              select
              fullWidth
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              required
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button onClick={editingUser ? handleUpdateUser : handleCreateUser} variant="contained" disabled={!formData.name || !formData.email || (!editingUser && !formData.password)}>
            {editingUser ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, user: null })}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user <strong>{deleteDialog.user?.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, user: null })}>Cancel</Button>
          <Button onClick={handleDeleteUser} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </PageWrapper>
  );
};

export default UserManagement;
