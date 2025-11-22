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
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warehouse as WarehouseIcon,
} from '@mui/icons-material';
import { storageBinsAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';

const StorageBins = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [bins, setBins] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingBin, setEditingBin] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, bin: null });
  const [formData, setFormData] = useState({
    name: '',
    type: 'raw',
    capacityKg: '',
    location: '',
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchBins();
    fetchSummary();
  }, [isAuthenticated, navigate]);

  const fetchBins = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await storageBinsAPI.getStorageBins();
      if (response.data?.bins) {
        setBins(response.data.bins);
      }
    } catch (err) {
      console.error('Failed to fetch storage bins:', err);
      setError('Failed to load storage bins. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await storageBinsAPI.getStorageSummary();
      if (response.data?.summary) {
        setSummary(response.data.summary);
      }
    } catch (err) {
      console.error('Failed to fetch storage summary:', err);
    }
  };

  const handleCreateBin = async () => {
    try {
      setError('');
      await storageBinsAPI.createStorageBin(formData);
      setFormOpen(false);
      resetForm();
      await fetchBins();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to create storage bin:', err);
      setError(err.response?.data?.error || 'Failed to create storage bin. Please try again.');
    }
  };

  const handleUpdateBin = async () => {
    try {
      setError('');
      await storageBinsAPI.updateStorageBin(editingBin._id, formData);
      setFormOpen(false);
      setEditingBin(null);
      resetForm();
      await fetchBins();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to update storage bin:', err);
      setError(err.response?.data?.error || 'Failed to update storage bin. Please try again.');
    }
  };

  const handleDeleteBin = async () => {
    try {
      await storageBinsAPI.deleteStorageBin(deleteDialog.bin._id);
      setDeleteDialog({ open: false, bin: null });
      await fetchBins();
      await fetchSummary();
    } catch (err) {
      console.error('Failed to delete storage bin:', err);
      alert(err.response?.data?.error || 'Failed to delete storage bin. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'raw',
      capacityKg: '',
      location: '',
    });
  };

  const openEditDialog = (bin) => {
    setEditingBin(bin);
    setFormData({
      name: bin.name,
      type: bin.type,
      capacityKg: bin.capacityKg,
      location: bin.location || '',
    });
    setFormOpen(true);
  };

  const getUtilizationPercent = (bin) => {
    if (!bin.capacityKg) return 0;
    return Math.round((bin.currentKg / bin.capacityKg) * 100);
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'raw': return 'primary';
      case 'finished': return 'success';
      case 'byproduct': return 'warning';
      default: return 'default';
    }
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
          Storage Bins Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            resetForm();
            setEditingBin(null);
            setFormOpen(true);
          }}
        >
          Add Storage Bin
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
                  Total Bins
                </Typography>
                <Typography variant="h4">
                  {summary.totalBins || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Capacity
                </Typography>
                <Typography variant="h4">
                  {summary.totalCapacityKg?.toLocaleString() || 0} kg
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Used
                </Typography>
                <Typography variant="h4">
                  {summary.totalUsedKg?.toLocaleString() || 0} kg
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {summary.utilizationPercent?.toFixed(1) || 0}% utilized
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Storage Bins Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Location</TableCell>
              <TableCell align="right">Capacity (kg)</TableCell>
              <TableCell align="right">Current (kg)</TableCell>
              <TableCell>Utilization</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bins.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Box sx={{ py: 3 }}>
                    <WarehouseIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary">
                      No storage bins found. Create your first storage bin to get started.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              bins.map((bin) => {
                const utilization = getUtilizationPercent(bin);
                return (
                  <TableRow key={bin._id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {bin.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={bin.type}
                        color={getTypeColor(bin.type)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{bin.location || 'N/A'}</TableCell>
                    <TableCell align="right">
                      {bin.capacityKg?.toLocaleString() || 0}
                    </TableCell>
                    <TableCell align="right">
                      {bin.currentKg?.toLocaleString() || 0}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={utilization}
                          sx={{ flexGrow: 1, height: 8, borderRadius: 1 }}
                          color={utilization > 90 ? 'error' : utilization > 70 ? 'warning' : 'success'}
                        />
                        <Typography variant="body2" sx={{ minWidth: 40 }}>
                          {utilization}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={bin.status || 'active'}
                        color={bin.status === 'active' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => openEditDialog(bin)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => setDeleteDialog({ open: true, bin })}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create/Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingBin ? 'Edit Storage Bin' : 'Create New Storage Bin'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Bin Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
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
                <MenuItem value="raw">Raw Materials</MenuItem>
                <MenuItem value="finished">Finished Goods</MenuItem>
                <MenuItem value="byproduct">By-products</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Capacity (kg)"
                type="number"
                value={formData.capacityKg}
                onChange={(e) => setFormData({ ...formData, capacityKg: e.target.value })}
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Warehouse A, Section 1"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button
            onClick={editingBin ? handleUpdateBin : handleCreateBin}
            variant="contained"
            disabled={!formData.name || !formData.capacityKg}
          >
            {editingBin ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, bin: null })}>
        <DialogTitle>Delete Storage Bin</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{deleteDialog.bin?.name}"? This action cannot be undone.
            {deleteDialog.bin?.currentKg > 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                This bin contains {deleteDialog.bin.currentKg}kg of stock. Please empty it first.
              </Alert>
            )}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, bin: null })}>Cancel</Button>
          <Button
            onClick={handleDeleteBin}
            color="error"
            variant="contained"
            disabled={deleteDialog.bin?.currentKg > 0}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </PageWrapper>
  );
};

export default StorageBins;

