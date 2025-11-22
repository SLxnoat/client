import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Container,
  Box,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Alert,
  IconButton,
  Autocomplete,
  Typography,
  Button,
} from '@mui/material';
import { Add as AddIcon, Person as PersonIcon, Delete as DeleteIcon, Loop, Inventory2 as InventoryIcon } from '@mui/icons-material';
import { salesAPI, customersAPI, inventoryAPI, usersAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { exportSalesOrdersToPDF, exportSalesOrdersToExcel } from '../utils/exportUtils';
import { PageHeader, StatCard, EnhancedTable, ActionButton, ExportMenu, LoadingState, EmptyState } from '../components/common';

const Sales = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerId: '',
    customerAddress: '',
    customerPhone: '',
    deliveryDate: '',
    dispatchDate: '',
    driverId: '',
    discountPercent: 0,
    items: [{ sku: '', qtyKg: '', unitPrice: 0, productName: '' }]
  });

  const fetchData = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError('');
        } else {
          setRefreshing(true);
        }
        const [ordersRes, inventoryRes] = await Promise.all([salesAPI.getOrders(), inventoryAPI.getFinishedGoods()]);
        if (ordersRes.data?.orders) setOrders(ordersRes.data.orders);
        if (inventoryRes.data?.goods) setInventory(inventoryRes.data.goods);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load sales data');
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
    fetchData();
    fetchCustomers();
    fetchDrivers();
  }, [fetchData, isAuthenticated, navigate]);

  const fetchCustomers = async (searchQuery = '') => {
    try {
      const response = await customersAPI.getCustomers({ search: searchQuery });
      setCustomers(response.data.customers || []);
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  };

  const fetchDrivers = async () => {
    try {
      const response = await usersAPI.getUsers({ role: 'driver' });
      setDrivers(response.data?.users || []);
    } catch (err) {
      console.error('Error fetching drivers:', err);
    }
  };

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      ...formData,
      customerName: customer.name,
      customerAddress: customer.address ? `${customer.address.street}, ${customer.address.city}, ${customer.address.state} ${customer.address.zipCode}` : '',
      customerPhone: customer.phone,
      paymentTerms: customer.paymentTerms || 'cash'
    });
  };

  const handleCreateOrder = async () => {
    try {
      setError('');
      const enrichedItems = formData.items.map(item => {
        const product = inventory.find(p => p.sku === item.sku);
        return {
          ...item,
          productName: product ? `${product.paddyType} Rice - ${product.riceGrade}` : 'Unknown Product',
          totalPrice: Number(item.qtyKg) * Number(item.unitPrice)
        };
      });

      const payload = { ...formData, items: enrichedItems };
      await salesAPI.createOrder(payload);
      setOpenDialog(false);
      fetchData({ silent: true });
    } catch (err) {
      console.error('Error creating order:', err);
      setError(err.response?.data?.error || 'Failed to create order');
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await salesAPI.updateOrderStatus(id, newStatus);
      fetchData({ silent: true });
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update status');
    }
  };

  const handleGenerateInvoice = async (orderId) => {
    try {
      await salesAPI.createInvoice({ orderId });
      fetchData({ silent: true });
    } catch (err) {
      console.error('Error generating invoice:', err);
      setError('Failed to generate invoice');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'default';
      case 'confirmed': return 'info';
      case 'delivered': return 'success';
      default: return 'primary';
    }
  };

  const stats = useMemo(() => {
    const confirmed = orders.filter((o) => o.status === 'confirmed').length;
    const draft = orders.filter((o) => o.status === 'draft').length;
    const delivered = orders.filter((o) => o.status === 'delivered').length;
    const totalValue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    return { total: orders.length, confirmed, draft, delivered, totalValue };
  }, [orders]);

  const columns = useMemo(
    () => [
      { field: 'orderNumber', label: 'Order #' },
      { field: 'customerName', label: 'Customer' },
      {
        field: 'createdAt',
        label: 'Date',
        render: (value) => new Date(value).toLocaleDateString(),
      },
      {
        field: 'totalAmount',
        label: 'Amount',
        align: 'right',
        render: (value) => `₹${Number(value || 0).toLocaleString()}`,
      },
      {
        field: 'status',
        label: 'Status',
        render: (value, row) => <Chip label={value} color={getStatusColor(row.status)} size="small" />,
      },
      {
        field: 'actions',
        label: 'Actions',
        align: 'right',
        render: (_, row) => (
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            {row.status === 'draft' && <ActionButton size="small" variant="outlined" label="Confirm" onClick={() => handleStatusUpdate(row._id, 'confirmed')} />}
            {row.status === 'confirmed' && <ActionButton size="small" variant="outlined" label="Invoice" onClick={() => handleGenerateInvoice(row._id)} />}
          </Box>
        ),
      },
    ],
    [handleGenerateInvoice, handleStatusUpdate]
  );

  const headerMeta = [
    { label: 'Total orders', value: stats.total },
    { label: 'Confirmed', value: stats.confirmed, color: 'info' },
    { label: 'Delivered', value: stats.delivered, color: 'success' },
  ];

  if (loading) {
    return <LoadingState message="Loading sales data..." fullScreen />;
  }

  return (
    <>
      <PageHeader
        title="Sales Management"
        subtitle="Create orders, dispatch deliveries, and generate invoices"
        icon={InventoryIcon}
        meta={headerMeta}
        actions={[
          <ActionButton
            key="refresh"
            label={refreshing ? 'Refreshing...' : 'Refresh'}
            icon={<Loop />}
            loading={refreshing}
            variant="outlined"
            onClick={() => fetchData({ silent: true })}
          />,
          <ExportMenu key="export" onExportPDF={() => exportSalesOrdersToPDF(orders)} onExportExcel={() => exportSalesOrdersToExcel(orders)} disabled={!orders.length} />,
          <ActionButton key="new" label="Create Sales Order" icon={<AddIcon />} onClick={() => setOpenDialog(true)} />,
        ]}
      />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <StatCard title="Total Orders" value={stats.total} subtitle="All statuses" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Confirmed" value={stats.confirmed} color="info" subtitle="Ready for invoicing" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Delivered" value={stats.delivered} color="success" subtitle="Completed deliveries" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Pipeline Value" value={`₹${stats.totalValue.toLocaleString()}`} color="secondary" subtitle="Total order amount" />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        {orders.length === 0 ? <EmptyState title="No sales orders" message="Create a sales order to get started." /> : <EnhancedTable columns={columns} data={orders} />}
      </Paper>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="lg" fullWidth>
        <DialogTitle>New Sales Order</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Autocomplete
                options={customers}
                getOptionLabel={(option) => `${option.name} (${option.phone})`}
                value={selectedCustomer}
                onChange={(event, newValue) => {
                  if (newValue) {
                    handleCustomerSelect(newValue);
                  } else {
                    setSelectedCustomer(null);
                    setFormData({ ...formData, customerName: '', customerAddress: '', customerPhone: '' });
                  }
                }}
                renderOption={(props, option) => (
                  <li {...props}>
                    {option.name} - {option.phone}
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search Customer"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          <IconButton onClick={() => setCustomerDialogOpen(true)}>
                            <PersonIcon />
                          </IconButton>
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth label="Customer Name"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth label="Phone"
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
              />
            </Grid>
            <Grid item xs={8}>
              <TextField
                fullWidth label="Address"
                value={formData.customerAddress}
                onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth type="date" label="Delivery Date" InputLabelProps={{ shrink: true }}
                value={formData.deliveryDate}
                onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                select
                fullWidth
                label="Driver (Optional)"
                value={formData.driverId}
                onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                SelectProps={{ native: true }}
              >
                <option value="">None</option>
                {drivers.map((driver) => (
                  <option key={driver._id} value={driver._id}>
                    {driver.name}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth type="date" label="Dispatch Date" InputLabelProps={{ shrink: true }}
                value={formData.dispatchDate || ''}
                onChange={(e) => setFormData({ ...formData, dispatchDate: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Order Items</Typography>
                <Button variant="outlined" size="small" onClick={() => {
                  setFormData({
                    ...formData,
                    items: [...formData.items, { sku: '', qtyKg: '', unitPrice: 0, productName: '' }]
                  });
                }}>
                  Add Item
                </Button>
              </Box>

              {formData.items.map((item, index) => (
                <Grid container spacing={2} key={index} sx={{ mb: 2, pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                  <Grid item xs={4}>
                    <TextField
                      select fullWidth label="Product"
                      value={item.sku}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        const product = inventory.find(p => p.sku === e.target.value);
                        newItems[index] = {
                          ...newItems[index],
                          sku: e.target.value,
                          productName: product ? `${product.paddyType} Rice - ${product.riceGrade}` : '',
                          unitPrice: product ? product.pricePerKg || 0 : 0
                        };
                        setFormData({ ...formData, items: newItems });
                      }}
                    >
                      {inventory.map((prod) => (
                        <MenuItem key={prod._id} value={prod.sku}>
                          {prod.paddyType} Rice - {prod.riceGrade} (Avail: {prod.weightKg}kg)
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      fullWidth type="number" label="Qty (Kg)"
                      value={item.qtyKg}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        newItems[index] = { ...newItems[index], qtyKg: e.target.value };
                        setFormData({ ...formData, items: newItems });
                      }}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      fullWidth type="number" label="Unit Price"
                      value={item.unitPrice}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        newItems[index] = { ...newItems[index], unitPrice: parseFloat(e.target.value) || 0 };
                        setFormData({ ...formData, items: newItems });
                      }}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <TextField
                      fullWidth label="Total"
                      value={`Rs. ${(item.qtyKg * item.unitPrice).toLocaleString()}`}
                      InputProps={{ readOnly: true }}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    {formData.items.length > 1 && (
                      <IconButton
                        onClick={() => {
                          const newItems = formData.items.filter((_, i) => i !== index);
                          setFormData({ ...formData, items: newItems });
                        }}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Grid>
                </Grid>
              ))}
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="h6">
                  Sub Total: Rs. {formData.items.reduce((sum, item) => sum + (item.qtyKg * item.unitPrice), 0).toLocaleString()}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateOrder} variant="contained" disabled={formData.items.some(item => !item.sku || !item.qtyKg)}>
            Create Order
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Sales;
