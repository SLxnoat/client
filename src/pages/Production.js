import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Typography, Box, Button, TextField, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, Card, CardContent, Stack, InputAdornment, Grid, Divider, Chip
} from '@mui/material';
import { Add as AddIcon, Search as SearchIcon, CheckCircle } from '@mui/icons-material';
import BatchTable from '../components/production/BatchTable';
import BatchForm from '../components/production/BatchForm';
import BatchStats from '../components/production/BatchStats';
import { productionAPI, settingsAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';

const Production = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [settings, setSettings] = useState(null);

  // Dialog States
  const [formOpen, setFormOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, batch: null });
  const [completeDialog, setCompleteDialog] = useState({ open: false, batch: null });

  // Completion Form State
  const [completionData, setCompletionData] = useState({
    riceWeightKg: '',
    brokenRiceKg: '',
    branKg: '',
    huskKg: '',
    notes: ''
  });

  // Fetch batches and settings
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [batchesRes, settingsRes] = await Promise.all([
        productionAPI.getAllBatches(),
        settingsAPI.getMillSettings()
      ]);

      if (batchesRes.data?.batches) {
        setBatches(batchesRes.data.batches);
      }
      if (settingsRes.data?.settings) {
        setSettings(settingsRes.data.settings);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Failed to load production data.');
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Check auth on mount
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchData();
  }, [isAuthenticated, navigate, fetchData]);

  // Filter batches based on search
  const filteredBatches = batches.filter(batch =>
    batch.paddyType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Create new batch
  const handleCreateBatch = async (batchData) => {
    try {
      setError('');
      await productionAPI.createBatch(batchData);
      showToast('Production batch started successfully', 'success');
      setFormOpen(false);
      fetchData();
    } catch (err) {
      console.error('Failed to create batch:', err);
      setError(err.response?.data?.error || 'Failed to create batch');
      showToast(err.response?.data?.error || 'Failed to create batch', 'error');
    }
  };

  // Update batch
  const handleUpdateBatch = async (batchId, batchData) => {
    try {
      setError('');
      await productionAPI.updateBatch(batchId, batchData);
      showToast('Batch updated successfully', 'success');
      setFormOpen(false);
      setEditingBatch(null);
      fetchData();
    } catch (err) {
      console.error('Failed to update batch:', err);
      setError('Failed to update batch');
      showToast('Failed to update batch', 'error');
    }
  };

  // Open Complete Dialog
  const handleOpenCompleteDialog = (batch) => {
    setCompleteDialog({ open: true, batch });

    // Use settings for estimates if available, otherwise defaults
    const recoveryRate = settings?.millingRecoveryRate || 0.67;
    const brokenRate = settings?.brokenRiceRate || 0.05;
    const branRate = settings?.branYieldRate || 0.08;
    const huskRate = settings?.huskYieldRate || 0.20;

    const estimatedRice = Math.round(batch.inputQuantityKg * recoveryRate);
    const estimatedBroken = Math.round(batch.inputQuantityKg * brokenRate);
    const estimatedBran = Math.round(batch.inputQuantityKg * branRate);
    const estimatedHusk = Math.round(batch.inputQuantityKg * huskRate);

    setCompletionData({
      riceWeightKg: estimatedRice,
      brokenRiceKg: estimatedBroken,
      branKg: estimatedBran,
      huskKg: estimatedHusk,
      notes: ''
    });
  };

  // Submit Completion
  const handleSubmitCompletion = async () => {
    try {
      if (!completeDialog.batch) return;

      await productionAPI.completeBatch(completeDialog.batch._id, completionData);
      showToast('Batch completed successfully', 'success');
      setCompleteDialog({ open: false, batch: null });
      fetchData();
    } catch (err) {
      console.error('Failed to complete batch:', err);
      showToast(err.response?.data?.error || 'Failed to complete batch', 'error');
    }
  };

  // Delete batch
  const handleDeleteBatch = async () => {
    if (!deleteDialog.batch) return;

    try {
      const batchId = deleteDialog.batch._id;
      setError('');
      await productionAPI.delete(batchId);

      showToast('Batch deleted successfully', 'success');
      setDeleteDialog({ open: false, batch: null });
      fetchData();
    } catch (err) {
      console.error('Failed to delete batch:', err);
      setError('Failed to delete batch');
      showToast('Failed to delete batch', 'error');
    }
  };

  // Action handlers for table
  const handleEdit = (batch) => {
    setEditingBatch(batch);
    setFormOpen(true);
  };

  const handleDelete = (batch) => {
    setDeleteDialog({ open: true, batch });
  };

  if (loading) {
    return (
      <>
        <CircularProgress size={50} sx={{ mt: 4 }} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading Production Batches...
        </Typography>
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight={600}>
          🏭 Production Management
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { setEditingBatch(null); setFormOpen(true); }}
          size="large"
          sx={{ borderRadius: 2 }}
        >
          Start New Batch
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <BatchStats batches={batches} />

      {/* Search Bar */}
      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search by Batch ID, Paddy Type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            size="small"
          />
        </CardContent>
      </Card>

      {/* Batches Table */}
      <BatchTable
        batches={filteredBatches}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onComplete={handleOpenCompleteDialog}
        loading={loading}
      />

      {/* Add/Edit Batch Form Dialog */}
      <BatchForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingBatch(null); }}
        onSave={editingBatch ? (data) => handleUpdateBatch(editingBatch._id, data) : handleCreateBatch}
        initialData={editingBatch}
      />

      {/* Complete Batch Dialog */}
      <Dialog open={completeDialog.open} onClose={() => setCompleteDialog({ open: false, batch: null })} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Complete Batch: {completeDialog.batch?.batchNumber || completeDialog.batch?._id}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Input Quantity: <strong>{completeDialog.batch?.inputQuantityKg} kg</strong> ({completeDialog.batch?.paddyType})
            </Alert>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Divider><Chip label="Output Yields" /></Divider>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Rice Output (kg) *"
                  type="number"
                  value={completionData.riceWeightKg}
                  onChange={(e) => setCompletionData({ ...completionData, riceWeightKg: e.target.value })}
                  required
                  autoFocus
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Broken Rice (kg)"
                  type="number"
                  value={completionData.brokenRiceKg}
                  onChange={(e) => setCompletionData({ ...completionData, brokenRiceKg: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Bran (kg)"
                  type="number"
                  value={completionData.branKg}
                  onChange={(e) => setCompletionData({ ...completionData, branKg: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Husk (kg)"
                  type="number"
                  value={completionData.huskKg}
                  onChange={(e) => setCompletionData({ ...completionData, huskKg: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={completionData.notes}
                  onChange={(e) => setCompletionData({ ...completionData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setCompleteDialog({ open: false, batch: null })}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmitCompletion}
            variant="contained"
            color="success"
            startIcon={<CheckCircle />}
            disabled={!completionData.riceWeightKg}
          >
            Complete Batch
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, batch: null })}
      >
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this batch? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, batch: null })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteBatch} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Production;
