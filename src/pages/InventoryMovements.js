import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Alert,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  SwapHoriz as SwapHorizIcon,
} from '@mui/icons-material';
import { inventoryMovementsAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import PageWrapper from '../components/layout/PageWrapper';

const InventoryMovements = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [movements, setMovements] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    type: 'all',
    refType: 'all',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchMovements();
    fetchSummary();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    fetchMovements();
  }, [filters]);

  const fetchMovements = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.refType !== 'all') params.refType = filters.refType;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await inventoryMovementsAPI.getMovements(params);
      if (response.data?.movements) {
        setMovements(response.data.movements);
      }
    } catch (err) {
      console.error('Failed to fetch inventory movements:', err);
      setError('Failed to load inventory movements. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      
      const response = await inventoryMovementsAPI.getMovementSummary(params);
      if (response.data?.summary) {
        setSummary(response.data.summary);
      }
    } catch (err) {
      console.error('Failed to fetch movement summary:', err);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'IN': return <TrendingUpIcon color="success" />;
      case 'OUT': return <TrendingDownIcon color="error" />;
      case 'ADJUST': return <SwapHorizIcon color="warning" />;
      default: return null;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'IN': return 'success';
      case 'OUT': return 'error';
      case 'ADJUST': return 'warning';
      default: return 'default';
    }
  };

  const getRefTypeLabel = (refType) => {
    const labels = {
      purchase: 'Purchase',
      production: 'Production',
      sale: 'Sale',
      adjustment: 'Adjustment',
      transfer: 'Transfer',
    };
    return labels[refType] || refType;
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
      <Typography variant="h4" component="h1" gutterBottom>
        Inventory Movements Audit Trail
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Summary Cards */}
      {summary && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Movements
                </Typography>
                <Typography variant="h4">
                  {summary.totalMovements || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total IN
                </Typography>
                <Typography variant="h4" color="success.main">
                  {summary.totalIn?.toLocaleString() || 0} kg
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total OUT
                </Typography>
                <Typography variant="h4" color="error.main">
                  {summary.totalOut?.toLocaleString() || 0} kg
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel>Movement Type</InputLabel>
              <Select
                value={filters.type}
                label="Movement Type"
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="IN">IN</MenuItem>
                <MenuItem value="OUT">OUT</MenuItem>
                <MenuItem value="ADJUST">ADJUST</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel>Reference Type</InputLabel>
              <Select
                value={filters.refType}
                label="Reference Type"
                onChange={(e) => setFilters({ ...filters, refType: e.target.value })}
              >
                <MenuItem value="all">All References</MenuItem>
                <MenuItem value="purchase">Purchase</MenuItem>
                <MenuItem value="production">Production</MenuItem>
                <MenuItem value="sale">Sale</MenuItem>
                <MenuItem value="adjustment">Adjustment</MenuItem>
                <MenuItem value="transfer">Transfer</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              type="date"
              label="Start Date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              type="date"
              label="End Date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Movements Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date & Time</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Product</TableCell>
              <TableCell align="right">Quantity (kg)</TableCell>
              <TableCell>From Bin</TableCell>
              <TableCell>To Bin</TableCell>
              <TableCell>Reference</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Created By</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {movements.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <Box sx={{ py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      No inventory movements found for the selected filters.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              movements.map((movement) => (
                <TableRow key={movement._id} hover>
                  <TableCell>
                    {movement.createdAt
                      ? format(new Date(movement.createdAt), 'MMM dd, yyyy HH:mm')
                      : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getTypeIcon(movement.type)}
                      <Chip
                        label={movement.type}
                        color={getTypeColor(movement.type)}
                        size="small"
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    {movement.productId?.name || movement.productId?.sku || 'N/A'}
                  </TableCell>
                  <TableCell align="right">
                    {movement.qtyKg?.toLocaleString() || 0}
                  </TableCell>
                  <TableCell>
                    {movement.fromBin?.name || 'N/A'}
                  </TableCell>
                  <TableCell>
                    {movement.toBin?.name || 'N/A'}
                  </TableCell>
                  <TableCell>
                    {movement.refType ? (
                      <Chip
                        label={getRefTypeLabel(movement.refType)}
                        size="small"
                        variant="outlined"
                      />
                    ) : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                      {movement.reason || 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {movement.createdBy?.name || 'System'}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </PageWrapper>
  );
};

export default InventoryMovements;

