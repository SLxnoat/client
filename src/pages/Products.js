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
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import { productsAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';

const Products = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, product: null });
  const [filterCategory, setFilterCategory] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    category: 'raw',
    unit: 'kg',
    basePrice: '',
    costPrice: '',
    sku: '',
    active: true,
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchProducts();
  }, [isAuthenticated, navigate]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const params = filterCategory !== 'all' ? { category: filterCategory } : {};
      const response = await productsAPI.getProducts(params);
      if (response.data?.products) {
        setProducts(response.data.products);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filterCategory]);

  const handleCreateProduct = async () => {
    try {
      setError('');
      await productsAPI.createProduct(formData);
      setFormOpen(false);
      resetForm();
      await fetchProducts();
    } catch (err) {
      console.error('Failed to create product:', err);
      setError(err.response?.data?.error || 'Failed to create product. Please try again.');
    }
  };

  const handleUpdateProduct = async () => {
    try {
      setError('');
      await productsAPI.updateProduct(editingProduct._id, formData);
      setFormOpen(false);
      setEditingProduct(null);
      resetForm();
      await fetchProducts();
    } catch (err) {
      console.error('Failed to update product:', err);
      setError(err.response?.data?.error || 'Failed to update product. Please try again.');
    }
  };

  const handleDeleteProduct = async () => {
    try {
      await productsAPI.deleteProduct(deleteDialog.product._id);
      setDeleteDialog({ open: false, product: null });
      await fetchProducts();
    } catch (err) {
      console.error('Failed to delete product:', err);
      alert(err.response?.data?.error || 'Failed to delete product. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'raw',
      unit: 'kg',
      basePrice: '',
      costPrice: '',
      sku: '',
      active: true,
    });
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      unit: product.unit,
      basePrice: product.basePrice || '',
      costPrice: product.costPrice || '',
      sku: product.sku || '',
      active: product.active !== false,
    });
    setFormOpen(true);
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'raw': return 'primary';
      case 'finished': return 'success';
      case 'byproduct': return 'warning';
      default: return 'default';
    }
  };

  const filteredProducts = filterCategory === 'all'
    ? products
    : products.filter(p => p.category === filterCategory);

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
          Product Catalog
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            resetForm();
            setEditingProduct(null);
            setFormOpen(true);
          }}
        >
          Add Product
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Filter */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          select
          label="Filter by Category"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="all">All Categories</MenuItem>
          <MenuItem value="raw">Raw Materials</MenuItem>
          <MenuItem value="finished">Finished Goods</MenuItem>
          <MenuItem value="byproduct">By-products</MenuItem>
        </TextField>
        <Typography variant="body2" color="text.secondary">
          Showing {filteredProducts.length} product(s)
        </Typography>
      </Box>

      {/* Products Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell align="right">Base Price</TableCell>
              <TableCell align="right">Cost Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Box sx={{ py: 3 }}>
                    <InventoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary">
                      No products found. Create your first product to get started.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => (
                <TableRow key={product._id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {product.sku}
                    </Typography>
                  </TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={product.category}
                      color={getCategoryColor(product.category)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{product.unit}</TableCell>
                  <TableCell align="right">
                    {product.basePrice ? `Rs. ${product.basePrice.toLocaleString()}` : 'N/A'}
                  </TableCell>
                  <TableCell align="right">
                    {product.costPrice ? `Rs. ${product.costPrice.toLocaleString()}` : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={product.active ? 'Active' : 'Inactive'}
                      color={product.active ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => openEditDialog(product)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setDeleteDialog({ open: true, product })}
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
          {editingProduct ? 'Edit Product' : 'Create New Product'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="SKU (Auto-generated if empty)"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="Leave empty for auto-generation"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <MenuItem value="raw">Raw Materials</MenuItem>
                <MenuItem value="finished">Finished Goods</MenuItem>
                <MenuItem value="byproduct">By-products</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Unit"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                required
              >
                <MenuItem value="kg">Kilogram (kg)</MenuItem>
                <MenuItem value="bag">Bag</MenuItem>
                <MenuItem value="piece">Piece</MenuItem>
                <MenuItem value="liters">Liters</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Base Price (Rs)"
                type="number"
                value={formData.basePrice}
                onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Cost Price (Rs)"
                type="number"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button
            onClick={editingProduct ? handleUpdateProduct : handleCreateProduct}
            variant="contained"
            disabled={!formData.name}
          >
            {editingProduct ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, product: null })}>
        <DialogTitle>Deactivate Product</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to deactivate "{deleteDialog.product?.name}"? This will mark it as inactive but won't delete it.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, product: null })}>Cancel</Button>
          <Button onClick={handleDeleteProduct} color="error" variant="contained">
            Deactivate
          </Button>
        </DialogActions>
      </Dialog>
    </PageWrapper>
  );
};

export default Products;

