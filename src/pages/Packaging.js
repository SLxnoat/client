import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  CircularProgress,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Inventory2 as PackagingIcon,
  AddCircle as AddStockIcon,
  RemoveCircle as RemoveStockIcon,
} from '@mui/icons-material';
import { packagingAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';

const Packaging = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [packaging, setPackaging] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [stockDialog, setStockDialog] = useState({ open: false, packaging: null, action: 'add' });
  const [editingPackaging, setEditingPackaging] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, packaging: null });
  const [formData, setFormData] = useState({
    name: '',
    type: '10kg',
    material: 'plastic',
    weightKg: '',
    costPerUnit: '',
    reorderLevel: '',
    active: true,
  });
  const [stockQuantity, setStockQuantity] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchPackaging();
    fetchSummary();
  }, [isAuthenticated, navigate]);

  const fetchPackaging = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await packagingAPI.getPackaging({ active: true });
      if (response.data?.packaging) {
        setPackaging(response.data.packaging);
      }
    } catch (err) {
      console.error('Failed to fetch packaging:', err);
      setError('Failed to load packaging. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await packagingAPI.getPackagingSummary();
      if (response.data?.summary) {
        setSummary(response.data.summary);
      }
    } catch (err) {
      console.error('Failed to fetch packaging summary:', err);
    }
  };

  const handleCreatePackaging = async () => {
    try {
      setError('');
      await packagingAPI.createPackaging(formData);
      setFormOpen(false);
      resetForm();
      await fetchPackaging();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to create packaging:', err);
      setError(err.response?.data?.error || 'Failed to create packaging. Please try again.');
    }
  };

  const handleUpdatePackaging = async () => {
    try {
      setError('');
      await packagingAPI.updatePackaging(editingPackaging._id, formData);
      setFormOpen(false);
      setEditingPackaging(null);
      resetForm();
      await fetchPackaging();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to update packaging:', err);
      setError(err.response?.data?.error || 'Failed to update packaging. Please try again.');
    }
  };

  const handleStockAction = async () => {
    try {
      if (stockDialog.action === 'add') {
        await packagingAPI.addPackagingStock(stockDialog.packaging._id, { quantity: parseInt(stockQuantity) });
      } else {
        await packagingAPI.removePackagingStock(stockDialog.packaging._id, { quantity: parseInt(stockQuantity) });
      }
      setStockDialog({ open: false, packaging: null, action: 'add' });
      setStockQuantity('');
      await fetchPackaging();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to update stock:', err);
      alert(err.response?.data?.error || 'Failed to update stock. Please try again.');
    }
  };

  const handleDeletePackaging = async () => {
    try {
      await packagingAPI.deletePackaging(deleteDialog.packaging._id);
      setDeleteDialog({ open: false, packaging: null });
      await fetchPackaging();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to delete packaging:', err);
      alert(err.response?.data?.error || 'Failed to delete packaging. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: '10kg',
      material: 'plastic',
      weightKg: '',
      costPerUnit: '',
      reorderLevel: '',
      active: true,
    });
  };

  const openEditDialog = (pkg) => {
    setEditingPackaging(pkg);
    setFormData({
      name: pkg.name,
      type: pkg.type,
      material: pkg.material || 'plastic',
      weightKg: pkg.weightKg || '',
      costPerUnit: pkg.costPerUnit || '',
      reorderLevel: pkg.reorderLevel || '',
      active: pkg.active !== false,
    });
    setFormOpen(true);
  };

  const isLowStock = (pkg) => {
    return pkg.reorderLevel && pkg.stockQuantity <= pkg.reorderLevel;
  };

  if (loading) {
    return (
      <PageWrapper sx={{ py: 6, textAlign: 'center' }}>
        <CircularProgress />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper sx={{ py: 0 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Packaging Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            resetForm();
            setEditingPackaging(null);
            setFormOpen(true);
          }}
        >
          Add Packaging
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Summary Cards */}
      {summary && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Types
                </Typography>
                <Typography variant="h4">
                  {summary.totalTypes || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Stock
                </Typography>
                <Typography variant="h4">
                  {summary.totalStock?.toLocaleString() || 0} units
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Value
                </Typography>
                <Typography variant="h4">
                  Rs. {summary.totalValue?.toLocaleString() || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Packaging Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Material</TableCell>
              <TableCell align="right">Weight (kg)</TableCell>
              <TableCell align="right">Stock</TableCell>
              <TableCell align="right">Reorder Level</TableCell>
              <TableCell align="right">Cost/Unit</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {packaging.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Box sx={{ py: 3 }}>
                    <PackagingIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary">
                      No packaging found. Create your first packaging type to get started.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              packaging.map((pkg) => (
                <TableRow key={pkg._id} hover sx={{ bgcolor: isLowStock(pkg) ? 'error.light' : 'inherit' }}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {pkg.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={pkg.type} size="small" />
                  </TableCell>
                  <TableCell>{pkg.material || 'N/A'}</TableCell>
                  <TableCell align="right">{pkg.weightKg || 0}</TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      color={isLowStock(pkg) ? 'error' : 'inherit'}
                      fontWeight={isLowStock(pkg) ? 'bold' : 'normal'}
                    >
                      {pkg.stockQuantity || 0}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{pkg.reorderLevel || 'N/A'}</TableCell>
                  <TableCell align="right">
                    Rs. {pkg.costPerUnit?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={pkg.active ? 'Active' : 'Inactive'}
                      color={pkg.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setStockDialog({ open: true, packaging: pkg, action: 'add' });
                        setStockQuantity('');
                      }}
                      color="success"
                      title="Add Stock"
                    >
                      <AddStockIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setStockDialog({ open: true, packaging: pkg, action: 'remove' });
                        setStockQuantity('');
                      }}
                      color="warning"
                      title="Remove Stock"
                    >
                      <RemoveStockIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => openEditDialog(pkg)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setDeleteDialog({ open: true, packaging: pkg })}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create/Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingPackaging ? 'Edit Packaging' : 'Create New Packaging'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Packaging Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g., Premium 25kg Bag"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                required
              >
                <MenuItem value="10kg">10kg</MenuItem>
                <MenuItem value="25kg">25kg</MenuItem>
                <MenuItem value="50kg">50kg</MenuItem>
                <MenuItem value="bulk">Bulk</MenuItem>
                <MenuItem value="custom">Custom</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Material"
                value={formData.material}
                onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                required
              >
                <MenuItem value="plastic">Plastic</MenuItem>
                <MenuItem value="jute">Jute</MenuItem>
                <MenuItem value="paper">Paper</MenuItem>
                <MenuItem value="polypropylene">Polypropylene</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Weight (kg)"
                type="number"
                value={formData.weightKg}
                onChange={(e) => setFormData({ ...formData, weightKg: e.target.value })}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Cost per Unit (Rs)"
                type="number"
                value={formData.costPerUnit}
                onChange={(e) => setFormData({ ...formData, costPerUnit: e.target.value })}
                inputProps={{ min: 0, step: 0.01 }}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reorder Level"
                type="number"
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                inputProps={{ min: 0 }}
                helperText="Alert when stock falls below this level"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button
            onClick={editingPackaging ? handleUpdatePackaging : handleCreatePackaging}
            variant="contained"
            disabled={!formData.name || !formData.costPerUnit}
          >
            {editingPackaging ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Stock Action Dialog */}
      <Dialog open={stockDialog.open} onClose={() => setStockDialog({ open: false, packaging: null, action: 'add' })}>
        <DialogTitle>
          {stockDialog.action === 'add' ? 'Add Stock' : 'Remove Stock'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Packaging: {stockDialog.packaging?.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Current Stock: {stockDialog.packaging?.stockQuantity || 0} units
          </Typography>
          <TextField
            fullWidth
            label="Quantity"
            type="number"
            value={stockQuantity}
            onChange={(e) => setStockQuantity(e.target.value)}
            inputProps={{ min: 1 }}
            required
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStockDialog({ open: false, packaging: null, action: 'add' })}>Cancel</Button>
          <Button
            onClick={handleStockAction}
            variant="contained"
            disabled={!stockQuantity || parseInt(stockQuantity) <= 0}
            color={stockDialog.action === 'add' ? 'success' : 'warning'}
          >
            {stockDialog.action === 'add' ? 'Add' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, packaging: null })}>
        <DialogTitle>Deactivate Packaging</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to deactivate "{deleteDialog.packaging?.name}"? This will mark it as inactive.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, packaging: null })}>Cancel</Button>
          <Button onClick={handleDeletePackaging} color="error" variant="contained">
            Deactivate
          </Button>
        </DialogActions>
      </Dialog>
    </PageWrapper>
  );
};

export default Packaging;

