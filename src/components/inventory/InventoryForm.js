import React, { useState, useEffect, useMemo } from 'react';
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
  Grid
} from '@mui/material';

const InventoryForm = ({ open, onClose, onSave, initialData, type }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    unit: '',
    minimumStock: '',
    supplier: '',
    grade: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Different categories based on type
  const rawCategories = ['Paddy', 'Chemical', 'Packaging', 'Other'];
  const finishedCategories = ['White Rice', 'By-product'];
  const grades = ['Premium', 'Standard', 'Grade A', 'Mixed', 'Other'];
  const units = useMemo(() => type === 'raw' ? ['kg', 'liters', 'bags', 'units'] : ['kg', 'bags', 'units'], [type]);

  useEffect(() => {
    if (open) {
      if (initialData) {
        // Edit mode - populate form with existing data
        setFormData({
          name: initialData.name || '',
          category: initialData.category || '',
          quantity: initialData.quantity || '',
          unit: initialData.unit || units[0],
          minimumStock: initialData.minimumStock || '',
          supplier: initialData.supplier || '',
          grade: initialData.grade || '',
        });
      } else {
        // Add mode - reset form
        setFormData({
          name: '',
          category: '',
          quantity: '',
          unit: units[0],
          minimumStock: '',
          supplier: '',
          grade: '',
        });
      }
      setError('');
    }
  }, [open, initialData, units]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Please enter an item name');
      return false;
    }

    if (!formData.category) {
      setError('Please select a category');
      return false;
    }

    if (!formData.quantity || isNaN(formData.quantity) || parseFloat(formData.quantity) < 0) {
      setError('Please enter a valid quantity (must be 0 or greater)');
      return false;
    }

    if (!formData.unit) {
      setError('Please select a unit');
      return false;
    }

    if (!formData.minimumStock || isNaN(formData.minimumStock) || parseFloat(formData.minimumStock) < 0) {
      setError('Please enter a valid minimum stock level (must be 0 or greater)');
      return false;
    }

    if (type === 'finished' && formData.category === 'By-product' && !formData.grade) {
      setError('Please select a grade for by-products');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      // Only include supplier for raw materials, grade for finished goods
      const filteredFormData = {
        ...formData,
        quantity: parseFloat(formData.quantity),
        minimumStock: parseFloat(formData.minimumStock),
      };

      // Remove irrelevant fields based on type
      if (type === 'finished' && !['By-product'].includes(formData.category)) {
        delete filteredFormData.grade; // Only by-products have grades
      }

      await onSave(filteredFormData);
      onClose();
    } catch (err) {
      console.error('Form submission error:', err);
      setError('Failed to save inventory item. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      category: '',
      quantity: '',
      unit: units[0],
      minimumStock: '',
      supplier: '',
      grade: '',
    });
    setError('');
    onClose();
  };

  const categories = type === 'raw' ? rawCategories : finishedCategories;

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '500px' }
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1 }}>
          {initialData ? `Edit ${type === 'raw' ? 'Raw Material' : 'Finished Goods'} Item` : `Add New ${type === 'raw' ? 'Raw Material' : 'Finished Goods'} Item`}
        </DialogTitle>

        <DialogContent>
          <Box sx={{ pt: 1 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              {/* Item Name */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Item Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                  helperText={`Enter the name of the ${type === 'raw' ? 'raw material' : 'finished goods'} item`}
                />
              </Grid>

              {/* Category */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    label="Category"
                    disabled={loading}
                  >
                    {categories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Quantity */}
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  label="Current Quantity"
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleChange}
                  disabled={loading}
                  inputProps={{
                    min: 0,
                    step: 0.1
                  }}
                  helperText="Current stock level"
                />
              </Grid>

              {/* Unit */}
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Unit</InputLabel>
                  <Select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    label="Unit"
                    disabled={loading}
                  >
                    {units.map((unit) => (
                      <MenuItem key={unit} value={unit}>
                        {unit}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Minimum Stock */}
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  label="Minimum Stock"
                  name="minimumStock"
                  type="number"
                  value={formData.minimumStock}
                  onChange={handleChange}
                  disabled={loading}
                  inputProps={{
                    min: 0,
                    step: 0.1
                  }}
                  helperText="Alert when stock falls below this level"
                />
              </Grid>

              {/* Supplier (Raw Materials Only) */}
              {type === 'raw' && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Supplier (Optional)"
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleChange}
                    disabled={loading}
                    helperText="Company or person supplying this item"
                  />
                </Grid>
              )}

              {/* Grade (Finished Goods By-products) */}
              {type === 'finished' && formData.category === 'By-product' && (
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Grade</InputLabel>
                    <Select
                      name="grade"
                      value={formData.grade}
                      onChange={handleChange}
                      label="Grade"
                      disabled={loading}
                    >
                      {grades.map((grade) => (
                        <MenuItem key={grade} value={grade}>
                          {grade}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}
            </Grid>

            {/* Info Section */}
            <Box sx={{ mt: 3, p: 2, bgcolor: type === 'raw' ? 'info.light' : 'success.light', borderRadius: 1 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>{type === 'raw' ? 'Raw Material' : 'Finished Goods'} Information:</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {type === 'raw'
                  ? 'Raw materials are used in the milling process. Track items like paddy, chemicals, and packaging materials.'
                  : 'Finished goods are the output of the milling process, including rice, bran, husks, and other by-products.'
                }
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
            {loading ? 'Saving...' : (initialData ? 'Update' : 'Add Item')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default InventoryForm;
