import React, { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Chip, Grid, Card, CardContent, Collapse, IconButton,
  Stack, Autocomplete, FormControl, InputLabel, OutlinedInput, ButtonGroup,
  Select, Container, Skeleton, TablePagination, Alert, InputAdornment, Tooltip, Divider
} from '@mui/material';
import {
  Add as AddIcon,
  TrendingUp, ShoppingCart, LocalShipping, Business,
  Search as SearchIcon, Clear, ExpandMore, ExpandLess,
  CheckCircle, HourglassEmpty, Cancel as CancelIcon, Refresh,
  PictureAsPdf, TableChart, Edit as EditIcon
} from '@mui/icons-material';
import { purchasesAPI, suppliersAPI, productsAPI } from '../services/apiClient';
import { exportPurchaseOrdersToPDF, exportPurchaseOrdersToExcel } from '../utils/exportUtils';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';

const Procurement = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  // Data State
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(null);

  // UI State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [editingId, setEditingId] = useState(null);

  // Filter State
  const [filters, setFilters] = useState({
    status: [],
    supplierId: '',
    search: '',
    dateFrom: '',
    dateTo: ''
  });

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Form State
  const [formData, setFormData] = useState({
    supplierId: '',
    paddyType: 'nadu',
    grossWeightKg: '',
    tareKg: '',
    moisturePercent: '',
    qualityGrade: 'standard',
    pricePerKg: '',
    transportCost: 0,
    unloadingCost: 0,
    storageBinId: '',
    receivedAt: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchAllData();
  }, [isAuthenticated, navigate]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [purchasesRes, productsRes, suppliersRes, summaryRes] = await Promise.all([
        purchasesAPI.getAll(),
        productsAPI.getProducts(),
        suppliersAPI.getAll(),
        purchasesAPI.getSummary().catch(() => ({ data: { summary: null } }))
      ]);

      if (purchasesRes.data?.purchases) setPurchases(purchasesRes.data.purchases);
      if (productsRes.data?.products) setProducts(productsRes.data.products);
      if (suppliersRes.data?.suppliers) setSuppliers(suppliersRes.data.suppliers);
      if (summaryRes.data?.summary) setSummary(summaryRes.data.summary);

    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load procurement data');
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePurchase = async () => {
    try {
      setError('');

      // Validate required fields
      if (!formData.supplierId || !formData.grossWeightKg || !formData.pricePerKg) {
        setError('Please fill in all required fields');
        return;
      }

      if (editingId) {
        await purchasesAPI.update(editingId, formData);
        showToast('Purchase order updated successfully', 'success');
      } else {
        await purchasesAPI.create(formData);
        showToast('Purchase order created successfully', 'success');
      }

      setOpenDialog(false);
      resetForm();
      fetchAllData();
    } catch (err) {
      console.error('Error saving purchase:', err);
      setError(err.response?.data?.error || 'Failed to save purchase');
      showToast(err.response?.data?.error || 'Failed to save purchase', 'error');
    }
  };

  const handleEditPurchase = (purchase) => {
    setEditingId(purchase._id);
    setFormData({
      supplierId: purchase.supplierId?._id || purchase.supplierId,
      paddyType: purchase.paddyType,
      grossWeightKg: purchase.grossWeightKg,
      tareKg: purchase.tareKg,
      moisturePercent: purchase.moisturePercent,
      qualityGrade: purchase.qualityGrade,
      pricePerKg: purchase.pricePerKg,
      transportCost: purchase.transportCost,
      unloadingCost: purchase.unloadingCost,
      storageBinId: purchase.storageBinId,
      receivedAt: purchase.receivedAt ? new Date(purchase.receivedAt).toISOString().split('T')[0] : '',
      notes: purchase.notes
    });
    setSelectedSupplier(suppliers.find(s => s._id === (purchase.supplierId?._id || purchase.supplierId)) || null);
    setOpenDialog(true);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await purchasesAPI.updateStatus(id, newStatus);
      showToast(`Status updated to ${newStatus}`, 'success');
      fetchAllData();
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update status');
      showToast('Failed to update status', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      supplierId: '',
      paddyType: 'nadu',
      grossWeightKg: '',
      tareKg: '',
      moisturePercent: '',
      qualityGrade: 'standard',
      pricePerKg: '',
      transportCost: 0,
      unloadingCost: 0,
      storageBinId: '',
      receivedAt: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setSelectedSupplier(null);
    setEditingId(null);
  };

  // Filtered and paginated purchases
  const filteredPurchases = useMemo(() => {
    return purchases.filter(purchase => {
      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(purchase.status)) {
        return false;
      }

      // Supplier filter
      if (filters.supplierId && purchase.supplierId?._id !== filters.supplierId) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesPO = purchase.poNumber?.toLowerCase().includes(searchLower);
        const matchesSupplier = purchase.supplierId?.name?.toLowerCase().includes(searchLower);
        if (!matchesPO && !matchesSupplier) return false;
      }

      return true;
    });
  }, [purchases, filters]);

  const paginatedPurchases = useMemo(() => {
    return filteredPurchases.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredPurchases, page, rowsPerPage]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'default';
      case 'confirmed': return 'info';
      case 'received': return 'success';
      case 'cancelled': return 'error';
      default: return 'primary';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft': return <HourglassEmpty fontSize="small" />;
      case 'confirmed': return <LocalShipping fontSize="small" />;
      case 'received': return <CheckCircle fontSize="small" />;
      case 'cancelled': return <CancelIcon fontSize="small" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <>
        <Grid container spacing={1.5}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
          <Grid item xs={12}>
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          </Grid>
        </Grid>
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight={600}>
          🌾 Procurement Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { resetForm(); setOpenDialog(true); }}
          size="large"
          sx={{ borderRadius: 2 }}
        >
          Create Purchase Order
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Statistics Cards */}
      {summary && (
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: 'primary.50', borderRadius: 2, boxShadow: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Total Purchase Orders
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {summary.totalPurchases}
                    </Typography>
                  </Box>
                  <ShoppingCart sx={{ fontSize: 48, color: 'primary.main', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: 'success.50', borderRadius: 2, boxShadow: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Total Amount Spent
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      Rs. {(summary.totalAmount || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 48, color: 'success.main', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: 'warning.50', borderRadius: 2, boxShadow: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Pending Orders
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {summary.pendingOrders}
                    </Typography>
                  </Box>
                  <HourglassEmpty sx={{ fontSize: 48, color: 'warning.main', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: 'info.50', borderRadius: 2, boxShadow: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Active Suppliers
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {summary.activeSuppliers}
                    </Typography>
                  </Box>
                  <Business sx={{ fontSize: 48, color: 'info.main', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              placeholder="Search PO# or Supplier..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                multiple
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                input={<OutlinedInput label="Status" />}
                renderValue={(selected) => selected.join(', ')}
              >
                {['draft', 'confirmed', 'received', 'cancelled'].map((status) => (
                  <MenuItem key={status} value={status}>
                    <Chip label={status} size="small" color={getStatusColor(status)} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              type="date"
              label="From Date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              type="date"
              label="To Date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          <Grid item xs={12} md={2}>
            <Stack direction="row" spacing={1}>
              <Tooltip title="Clear Filters">
                <IconButton
                  onClick={() => setFilters({ status: [], supplierId: '', search: '', dateFrom: '', dateTo: '' })}
                  color="error"
                >
                  <Clear />
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh">
                <IconButton onClick={fetchAllData} color="primary">
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Export Buttons */}
      {filteredPurchases.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <ButtonGroup variant="outlined" size="small">
            <Button
              startIcon={<PictureAsPdf />}
              onClick={() => exportPurchaseOrdersToPDF(filteredPurchases)}
              color="error"
            >
              Export PDF
            </Button>
            <Button
              startIcon={<TableChart />}
              onClick={() => exportPurchaseOrdersToExcel(filteredPurchases)}
              color="success"
            >
              Export Excel
            </Button>
          </ButtonGroup>
        </Box>
      )}

      {/* Purchase Orders Table */}
      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'grey.100' }}>
              <TableRow>
                <TableCell width={50} />
                <TableCell><strong>PO #</strong></TableCell>
                <TableCell><strong>Supplier</strong></TableCell>
                <TableCell><strong>Paddy Type</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell align="right"><strong>Net Weight (kg)</strong></TableCell>
                <TableCell align="right"><strong>Total Amount</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedPurchases.map((purchase) => (
                <React.Fragment key={purchase._id}>
                  <TableRow
                    hover
                    sx={{
                      '&:hover': { bgcolor: 'action.hover' },
                      cursor: 'pointer'
                    }}
                  >
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => setExpandedRow(expandedRow === purchase._id ? null : purchase._id)}
                      >
                        {expandedRow === purchase._id ? <ExpandLess /> : <ExpandMore />}
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} color="primary">
                        {purchase.poNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>{purchase.supplierId?.name || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip label={purchase.paddyType} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{new Date(purchase.receivedAt || purchase.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell align="right">{(purchase.netWeightKg || 0).toLocaleString()}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>
                        Rs. {(purchase.totalAmount || 0).toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={purchase.status}
                        color={getStatusColor(purchase.status)}
                        icon={getStatusIcon(purchase.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); handleEditPurchase(purchase); }}
                            disabled={purchase.status === 'cancelled'}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {purchase.status === 'draft' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={(e) => { e.stopPropagation(); handleStatusUpdate(purchase._id, 'confirmed'); }}
                          >
                            Confirm
                          </Button>
                        )}
                        {purchase.status === 'confirmed' && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="success"
                            onClick={(e) => { e.stopPropagation(); handleStatusUpdate(purchase._id, 'received'); }}
                          >
                            Mark Received
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>

                  {/* Expandable Row */}
                  <TableRow>
                    <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
                      <Collapse in={expandedRow === purchase._id} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                          <Typography variant="h6" gutterBottom>
                            Purchase Order Details
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Gross Weight</Typography>
                              <Typography variant="body2"><strong>{purchase.grossWeightKg} kg</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Tare Weight</Typography>
                              <Typography variant="body2"><strong>{purchase.tareKg || 0} kg</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Moisture %</Typography>
                              <Typography variant="body2"><strong>{purchase.moisturePercent || 'N/A'}%</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Quality Grade</Typography>
                              <Typography variant="body2"><strong>{purchase.qualityGrade}</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Price per Kg</Typography>
                              <Typography variant="body2"><strong>Rs. {purchase.pricePerKg}</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Transport Cost</Typography>
                              <Typography variant="body2"><strong>Rs. {purchase.transportCost || 0}</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Unloading Cost</Typography>
                              <Typography variant="body2"><strong>Rs. {purchase.unloadingCost || 0}</strong></Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="caption" color="text.secondary">Created By</Typography>
                              <Typography variant="body2"><strong>{purchase.createdBy?.name || 'System'}</strong></Typography>
                            </Grid>
                            {purchase.notes && (
                              <Grid item xs={12}>
                                <Typography variant="caption" color="text.secondary">Notes</Typography>
                                <Typography variant="body2">{purchase.notes}</Typography>
                              </Grid>
                            )}
                          </Grid>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}

              {filteredPurchases.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      No purchase orders found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredPurchases.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      {/* Create/Edit Purchase Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h5" fontWeight={600}>
            {editingId ? 'Edit Purchase Order' : 'New Purchase Order'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Supplier Selection */}
            <Grid item xs={12}>
              <Autocomplete
                options={suppliers}
                getOptionLabel={(option) => `${option.name} - ${option.phone || ''}`}
                value={selectedSupplier}
                onChange={(event, newValue) => {
                  setSelectedSupplier(newValue);
                  setFormData({ ...formData, supplierId: newValue?._id || '' });
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Supplier *"
                    required
                  />
                )}
              />
            </Grid>

            {/* Paddy Details */}
            <Grid item xs={12}>
              <Divider><Chip label="Paddy Details" /></Divider>
            </Grid>

            <Grid item xs={6}>
              <Autocomplete
                freeSolo
                options={['Nadu', 'Samba', 'Keeri Samba', 'Basmati', 'Red Raw']}
                value={formData.paddyType}
                onChange={(event, newValue) => {
                  setFormData({ ...formData, paddyType: newValue });
                }}
                onInputChange={(event, newInputValue) => {
                  setFormData({ ...formData, paddyType: newInputValue });
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Paddy Type *"
                    required
                    helperText="Select or type a new variety"
                  />
                )}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Quality Grade *"
                value={formData.qualityGrade}
                onChange={(e) => setFormData({ ...formData, qualityGrade: e.target.value })}
                required
              >
                <MenuItem value="premium">Premium</MenuItem>
                <MenuItem value="standard">Standard</MenuItem>
                <MenuItem value="basic">Basic</MenuItem>
              </TextField>
            </Grid>

            {/* Weight Details */}
            <Grid item xs={12}>
              <Divider><Chip label="Weight Details" /></Divider>
            </Grid>

            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Gross Weight (kg) *"
                type="number"
                value={formData.grossWeightKg}
                onChange={(e) => setFormData({ ...formData, grossWeightKg: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Tare Weight (kg)"
                type="number"
                value={formData.tareKg}
                onChange={(e) => setFormData({ ...formData, tareKg: e.target.value })}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Moisture %"
                type="number"
                value={formData.moisturePercent}
                onChange={(e) => setFormData({ ...formData, moisturePercent: e.target.value })}
              />
            </Grid>

            {/* Pricing Details */}
            <Grid item xs={12}>
              <Divider><Chip label="Pricing Details" /></Divider>
            </Grid>

            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Price per Kg *"
                type="number"
                value={formData.pricePerKg}
                onChange={(e) => setFormData({ ...formData, pricePerKg: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Transport Cost"
                type="number"
                value={formData.transportCost}
                onChange={(e) => setFormData({ ...formData, transportCost: e.target.value })}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Unloading Cost"
                type="number"
                value={formData.unloadingCost}
                onChange={(e) => setFormData({ ...formData, unloadingCost: e.target.value })}
              />
            </Grid>

            {/* Additional Info */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                label="Received Date"
                value={formData.receivedAt}
                onChange={(e) => setFormData({ ...formData, receivedAt: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </Grid>

            {/* Summary */}
            {formData.grossWeightKg && formData.pricePerKg && (
              <Grid item xs={12}>
                <Paper sx={{ p: 2, bgcolor: 'primary.50', borderRadius: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <Typography variant="caption" color="text.secondary">Net Weight</Typography>
                      <Typography variant="h6">
                        {(parseFloat(formData.grossWeightKg || 0) - parseFloat(formData.tareKg || 0)).toFixed(2)} kg
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="caption" color="text.secondary">Paddy Cost</Typography>
                      <Typography variant="h6">
                        Rs. {((parseFloat(formData.grossWeightKg || 0) - parseFloat(formData.tareKg || 0)) * parseFloat(formData.pricePerKg || 0)).toLocaleString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="caption" color="text.secondary">Total Amount</Typography>
                      <Typography variant="h6" color="primary">
                        Rs. {(
                          ((parseFloat(formData.grossWeightKg || 0) - parseFloat(formData.tareKg || 0)) * parseFloat(formData.pricePerKg || 0)) +
                          parseFloat(formData.transportCost || 0) +
                          parseFloat(formData.unloadingCost || 0)
                        ).toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => { setOpenDialog(false); resetForm(); }} size="large">
            Cancel
          </Button>
          <Button
            onClick={handleSavePurchase}
            variant="contained"
            disabled={!formData.supplierId || !formData.grossWeightKg || !formData.pricePerKg}
            size="large"
            sx={{ borderRadius: 2, px: 4 }}
          >
            {editingId ? 'Update Purchase Order' : 'Create Purchase Order'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Procurement;
