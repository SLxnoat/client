import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Alert,
  Grid,
  Chip,
  OutlinedInput,
} from '@mui/material';
import { usersAPI, maintenanceAPI, storageBinsAPI } from '../../services/apiClient';

const BatchForm = ({ open, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    paddyType: '',
    inputQuantityKg: '',
    paddyBreakdown: { nadu: 0, samba: 0 },
    operatorIds: [],
    machineIds: [],
    storageBinId: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [operators, setOperators] = useState([]);
  const [machines, setMachines] = useState([]);
  const [storageBins, setStorageBins] = useState([]);
  const [usePaddyBreakdown, setUsePaddyBreakdown] = useState(false);

  // Paddy types for Sri Lankan rice mills
  const paddyTypes = [
    'Nadu',
    'Basmati',
    'Red',
    'White',
    'Brown',
    'Black',
    'Red Samba',
    'White Samba',
    'Kalubalawe'
  ];

  useEffect(() => {
    if (open) {
      fetchOperators();
      fetchMachines();
      fetchStorageBins();
      
      if (initialData) {
        // Edit mode - populate form with existing data
        setFormData({
          paddyType: initialData.paddyType || '',
          inputQuantityKg: initialData.inputQuantityKg || initialData.quantity || '',
          paddyBreakdown: initialData.paddyBreakdown || { nadu: 0, samba: 0 },
          operatorIds: initialData.operatorIds || [],
          machineIds: initialData.machineIds || [],
          storageBinId: initialData.storageBinId || '',
          notes: initialData.notes || '',
        });
        setUsePaddyBreakdown(!!initialData.paddyBreakdown);
      } else {
        // Add mode - reset form
        setFormData({
          paddyType: '',
          inputQuantityKg: '',
          paddyBreakdown: { nadu: 0, samba: 0 },
          operatorIds: [],
          machineIds: [],
          storageBinId: '',
          notes: '',
        });
        setUsePaddyBreakdown(false);
      }
      setError('');
    }
  }, [open, initialData]);

  const fetchOperators = async () => {
    try {
      const response = await usersAPI.getUsers({ role: 'operator' });
      if (response.data?.users) {
        setOperators(response.data.users);
      }
    } catch (err) {
      console.error('Failed to fetch operators:', err);
    }
  };

  const fetchMachines = async () => {
    try {
      const response = await maintenanceAPI.getMachines();
      if (response.data?.machines) {
        setMachines(response.data.machines);
      }
    } catch (err) {
      console.error('Failed to fetch machines:', err);
    }
  };

  const fetchStorageBins = async () => {
    try {
      const response = await storageBinsAPI.getStorageBins({ type: 'raw' });
      if (response.data?.bins) {
        setStorageBins(response.data.bins);
      }
    } catch (err) {
      console.error('Failed to fetch storage bins:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (error) setError('');
  };

  const handlePaddyBreakdownChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      paddyBreakdown: {
        ...prev.paddyBreakdown,
        [field]: parseFloat(value) || 0
      }
    }));
  };

  const handleOperatorChange = (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      operatorIds: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const handleMachineChange = (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      machineIds: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const validateForm = () => {
    if (!formData.paddyType.trim()) {
      setError('Please select a paddy type');
      return false;
    }

    const quantity = usePaddyBreakdown
      ? (formData.paddyBreakdown.nadu + formData.paddyBreakdown.samba)
      : parseFloat(formData.inputQuantityKg);

    if (!quantity || isNaN(quantity) || quantity <= 0) {
      setError('Please enter a valid quantity (positive number)');
      return false;
    }

    if (quantity > 10000) {
      setError('Quantity cannot exceed 10,000 kg');
      return false;
    }

    if (usePaddyBreakdown) {
      if (formData.paddyBreakdown.nadu < 0 || formData.paddyBreakdown.samba < 0) {
        setError('Paddy breakdown quantities cannot be negative');
        return false;
      }
      if (formData.paddyBreakdown.nadu === 0 && formData.paddyBreakdown.samba === 0) {
        setError('Please enter at least one paddy type quantity');
        return false;
      }
    }

    return true;
  };

  const calculateExpectedYield = (quantity) => {
    if (!quantity || isNaN(quantity)) return 0;
    return Math.round(quantity * 0.67); // 67% expected yield
  };

  const getTotalQuantity = () => {
    if (usePaddyBreakdown) {
      return formData.paddyBreakdown.nadu + formData.paddyBreakdown.samba;
    }
    return parseFloat(formData.inputQuantityKg) || 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      const totalQty = getTotalQuantity();
      const batchData = {
        paddyType: formData.paddyType.trim(),
        inputQuantityKg: totalQty,
        inputPaddyKg: totalQty,
        ...(usePaddyBreakdown && { paddyBreakdown: formData.paddyBreakdown }),
        ...(formData.operatorIds.length > 0 && { operatorIds: formData.operatorIds }),
        ...(formData.machineIds.length > 0 && { machineIds: formData.machineIds }),
        ...(formData.storageBinId && { storageBinId: formData.storageBinId }),
        ...(formData.notes && { notes: formData.notes }),
      };

      await onSave(batchData);
      onClose();
    } catch (err) {
      console.error('Form submission error:', err);
      setError('Failed to save batch. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      paddyType: '',
      inputQuantityKg: '',
      paddyBreakdown: { nadu: 0, samba: 0 },
      operatorIds: [],
      machineIds: [],
      storageBinId: '',
      notes: '',
    });
    setUsePaddyBreakdown(false);
    setError('');
    onClose();
  };

  const expectedYield = calculateExpectedYield(getTotalQuantity());

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '600px' }
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1 }}>
          {initialData ? 'Edit Milling Batch' : 'Add New Milling Batch'}
        </DialogTitle>

        <DialogContent>
          <Box sx={{ pt: 1 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              {/* Paddy Type */}
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Paddy Type</InputLabel>
                  <Select
                    name="paddyType"
                    value={formData.paddyType}
                    onChange={handleChange}
                    label="Paddy Type"
                    disabled={loading}
                  >
                    {paddyTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Paddy Breakdown Toggle */}
              <Grid item xs={12}>
                <Button
                  variant={usePaddyBreakdown ? 'contained' : 'outlined'}
                  onClick={() => setUsePaddyBreakdown(!usePaddyBreakdown)}
                  size="small"
                >
                  {usePaddyBreakdown ? 'Using Paddy Breakdown' : 'Use Paddy Breakdown (Nadu/Samba Mix)'}
                </Button>
              </Grid>

              {/* Quantity or Paddy Breakdown */}
              {usePaddyBreakdown ? (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="Nadu Quantity (kg)"
                      type="number"
                      value={formData.paddyBreakdown.nadu}
                      onChange={(e) => handlePaddyBreakdownChange('nadu', e.target.value)}
                      disabled={loading}
                      inputProps={{ min: 0, step: 0.1 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="Samba Quantity (kg)"
                      type="number"
                      value={formData.paddyBreakdown.samba}
                      onChange={(e) => handlePaddyBreakdownChange('samba', e.target.value)}
                      disabled={loading}
                      inputProps={{ min: 0, step: 0.1 }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Total: {(formData.paddyBreakdown.nadu + formData.paddyBreakdown.samba).toLocaleString()} kg
                    </Typography>
                  </Grid>
                </>
              ) : (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    label="Quantity (kg)"
                    name="inputQuantityKg"
                    type="number"
                    value={formData.inputQuantityKg}
                    onChange={handleChange}
                    disabled={loading}
                    inputProps={{
                      min: 1,
                      max: 10000,
                      step: 0.1
                    }}
                    helperText="Enter paddy quantity in kilograms"
                  />
                </Grid>
              )}

              {/* Expected Yield Display */}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'success.light',
                    borderRadius: 1,
                    color: 'success.contrastText',
                  }}
                >
                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                    Expected Rice Yield
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {expectedYield.toLocaleString()} kg
                  </Typography>
                  <Typography variant="caption">
                    ~67% milling efficiency
                  </Typography>
                </Box>
              </Grid>

              {/* Operators Multi-Select */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Operators (Optional)</InputLabel>
                  <Select
                    multiple
                    value={formData.operatorIds}
                    onChange={handleOperatorChange}
                    input={<OutlinedInput label="Operators (Optional)" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => {
                          const operator = operators.find(op => op._id === value);
                          return <Chip key={value} label={operator?.name || value} size="small" />;
                        })}
                      </Box>
                    )}
                    disabled={loading}
                  >
                    {operators.map((operator) => (
                      <MenuItem key={operator._id} value={operator._id}>
                        {operator.name} ({operator.email})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Machines Multi-Select */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Machines (Optional)</InputLabel>
                  <Select
                    multiple
                    value={formData.machineIds}
                    onChange={handleMachineChange}
                    input={<OutlinedInput label="Machines (Optional)" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => {
                          const machine = machines.find(m => m._id === value);
                          return <Chip key={value} label={machine?.name || value} size="small" />;
                        })}
                      </Box>
                    )}
                    disabled={loading}
                  >
                    {machines.map((machine) => (
                      <MenuItem key={machine._id} value={machine._id}>
                        {machine.name} ({machine.type})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Storage Bin */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Storage Bin (Optional)</InputLabel>
                  <Select
                    value={formData.storageBinId}
                    onChange={(e) => setFormData({ ...formData, storageBinId: e.target.value })}
                    label="Storage Bin (Optional)"
                    disabled={loading}
                  >
                    <MenuItem value="">None</MenuItem>
                    {storageBins.map((bin) => (
                      <MenuItem key={bin._id} value={bin._id}>
                        {bin.name} ({bin.location || 'No location'})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Notes */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes (Optional)"
                  name="notes"
                  multiline
                  rows={2}
                  value={formData.notes}
                  onChange={handleChange}
                  disabled={loading}
                />
              </Grid>
            </Grid>

            {/* Additional Information */}
            <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>Note:</strong> Milling typically takes 8-10 hours. By-products include broken rice (12%), bran/husk (25%).
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCancel}
            disabled={loading}
            sx={{ mr: 1 }}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{ minWidth: 100 }}
          >
            {loading ? 'Saving...' : (initialData ? 'Update' : 'Add Batch')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default BatchForm;
