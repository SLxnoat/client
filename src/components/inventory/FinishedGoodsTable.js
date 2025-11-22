import React, { useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  LinearProgress,
  Typography,
  Box,
  Tooltip,
  TableSortLabel,
  Fab,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, AddCircle as AddIcon, RemoveCircle as RemoveIcon, History as HistoryIcon } from '@mui/icons-material';

// Sorting helper functions - moved outside component to avoid dependency warnings
const sortData = (array, comparator) => {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) {
      return order;
    }
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
};

const descendingComparator = (a, b, orderBy) => {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
};

const getComparator = (order, orderBy) => {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
};

const FinishedGoodsTable = ({ items, onEdit, onDelete, onAdjustStock, onViewHistory, loading }) => {
  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');

  // Sorting logic - must come before any early returns
  const sortedItems = React.useMemo(() => {
    const comparator = getComparator(order, orderBy);
    return sortData(items, comparator);
  }, [items, order, orderBy]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid date';
    }
  };

  const getStockStatusColor = (quantity, minStock) => {
    if (quantity <= minStock) return 'error';
    if (quantity <= minStock * 1.5) return 'warning';
    return 'success';
  };

  const getStockStatusText = (quantity, minStock) => {
    if (quantity <= minStock) return 'Critical';
    if (quantity <= minStock * 1.5) return 'Low';
    return 'Good';
  };

  const getGradeColor = (grade) => {
    const colors = {
      'Premium': 'success',
      'Standard': 'warning',
      'Mixed': 'info',
      'Grade A': 'primary',
      'Other': 'default'
    };
    return colors[grade] || 'default';
  };

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <LinearProgress sx={{ mb: 2 }} />
        <Typography align="center">Loading finished goods...</Typography>
      </Paper>
    );
  }

  return (
    <>
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === '_id'}
                    direction={orderBy === '_id' ? order : 'asc'}
                    onClick={() => handleRequestSort('_id')}
                  >
                    ID
                  </TableSortLabel>
                </TableCell>

                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'name'}
                    direction={orderBy === 'name' ? order : 'asc'}
                    onClick={() => handleRequestSort('name')}
                  >
                    Product Name
                  </TableSortLabel>
                </TableCell>

                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'category'}
                    direction={orderBy === 'category' ? order : 'asc'}
                    onClick={() => handleRequestSort('category')}
                  >
                    Category
                  </TableSortLabel>
                </TableCell>

                <TableCell align="center">
                  Grade
                </TableCell>

                <TableCell align="right">
                  <TableSortLabel
                    active={orderBy === 'quantity'}
                    direction={orderBy === 'quantity' ? order : 'asc'}
                    onClick={() => handleRequestSort('quantity')}
                  >
                    Quantity
                  </TableSortLabel>
                </TableCell>

                <TableCell align="center">
                  Unit
                </TableCell>

                <TableCell align="center">
                  Status
                </TableCell>

                <TableCell>
                  Last Updated
                </TableCell>

                <TableCell align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {sortedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      No finished goods found. Production batches will create finished goods here.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                sortedItems.map((item) => (
                  <TableRow
                    key={item._id}
                    hover
                    sx={{
                      bgcolor: item.quantity <= item.minimumStock ? 'error.lighter' : 'inherit',
                      '&:hover': {
                        bgcolor: item.quantity <= item.minimumStock ? 'error.light' : 'action.hover',
                      },
                    }}
                  >
                    <TableCell component="th" scope="row" sx={{ fontWeight: 'medium', fontFamily: 'monospace' }}>
                      {item._id}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 'medium' }}>
                      <Box>
                        <Typography variant="body2">
                          {item.name}
                        </Typography>
                        {item.category === 'By-product' && (
                          <Typography variant="caption" color="text.secondary">
                            From milling process
                          </Typography>
                        )}
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={item.category}
                        size="small"
                        color={item.category === 'By-product' ? 'warning' : 'success'}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={item.grade || 'Standard'}
                        size="small"
                        color={getGradeColor(item.grade)}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                          {item.quantity.toLocaleString()}
                        </Typography>
                        <Box display="flex" gap={0.5}>
                          <Tooltip title="Add to inventory">
                            <IconButton
                              size="small"
                              onClick={() => onAdjustStock(item._id, 1)}
                              color="success"
                              sx={{ p: 0.5 }}
                            >
                              <AddIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Remove from inventory">
                            <IconButton
                              size="small"
                              onClick={() => onAdjustStock(item._id, -1)}
                              color="warning"
                              sx={{ p: 0.5 }}
                              disabled={item.quantity <= 0}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell align="center">
                      <Typography variant="body2" color="text.secondary">
                        {item.unit}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={getStockStatusText(item.quantity, item.minimumStock)}
                        size="small"
                        color={getStockStatusColor(item.quantity, item.minimumStock)}
                        sx={{ minWidth: 70 }}
                      />
                      <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                        Min: {item.minimumStock}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      {formatDateTime(item.lastUpdated)}
                    </TableCell>

                    <TableCell align="center">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="Edit Item">
                          <IconButton
                            size="small"
                            onClick={() => onEdit(item)}
                            color="primary"
                            sx={{ '&:hover': { bgcolor: 'primary.light' } }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="View History">
                          <IconButton
                            size="small"
                            onClick={() => onViewHistory(item)}
                            color="info"
                            sx={{ '&:hover': { bgcolor: 'info.light' } }}
                          >
                            <HistoryIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete Item">
                          <IconButton
                            size="small"
                            onClick={() => onDelete(item)}
                            color="error"
                            sx={{ '&:hover': { bgcolor: 'error.light' } }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Floating Action Button for quick add */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 1000
        }}
        onClick={() => onEdit({ type: 'finished' })}
        title="Quick Add Finished Goods"
      >
        <AddIcon />
      </Fab>
    </>
  );
};

export default FinishedGoodsTable;
