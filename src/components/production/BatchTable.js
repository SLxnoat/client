import React from 'react';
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
  TableSortLabel
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, CheckCircle as CompleteIcon, Schedule as PendingIcon } from '@mui/icons-material';

// Utility functions for sorting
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

const getComparator = (order, orderBy) => {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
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

const BatchTable = ({ batches, onEdit, onDelete, onComplete, loading }) => {
  const [orderBy, setOrderBy] = React.useState('createdAt');
  const [order, setOrder] = React.useState('desc');

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedBatches = React.useMemo(() => {
    return sortData(batches, getComparator(order, orderBy));
  }, [batches, order, orderBy]);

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <LinearProgress sx={{ mb: 2 }} />
        <Typography align="center">Loading batches...</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell>Batch ID</TableCell>
              <TableCell>Paddy Type</TableCell>
              <TableCell align="right">Input (kg)</TableCell>
              <TableCell align="right">Output (kg)</TableCell>
              <TableCell>Created</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedBatches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No production batches found. Click "Start New Batch" to get started.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedBatches.map((batch) => (
                <TableRow
                  key={batch._id}
                  hover
                  sx={{
                    bgcolor: batch.status === 'completed' ? 'success.lighter' : 'inherit',
                    '&:hover': {
                      bgcolor: batch.status === 'completed' ? 'success.light' : 'action.hover',
                    },
                  }}
                >
                  <TableCell component="th" scope="row" sx={{ fontWeight: 'medium' }}>
                    {batch.batchId || batch._id}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={batch.paddyType || 'Unknown'}
                      size="small"
                      sx={{ fontWeight: 'medium' }}
                    />
                  </TableCell>

                  <TableCell align="right" sx={{ fontWeight: 'medium' }}>
                    {(batch.inputPaddyKg || 0).toLocaleString()}
                  </TableCell>

                  <TableCell align="right">
                    {batch.totalOutputKg ? (
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'medium', color: 'success.main' }}>
                          {batch.totalOutputKg.toLocaleString()} kg
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {batch.inputPaddyKg > 0 ? ((batch.totalOutputKg / batch.inputPaddyKg) * 100).toFixed(1) + '%' : '0%'} yield
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">—</Typography>
                    )}
                  </TableCell>

                  <TableCell sx={{ fontSize: '0.875rem' }}>
                    {formatDateTime(batch.createdAt)}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={batch.status || 'in_progress'}
                      size="small"
                      color={getStatusColor(batch.status)}
                      icon={batch.status === 'completed' ? <CompleteIcon /> : <PendingIcon />}
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      {batch.status !== 'completed' && (
                        <Tooltip title="Mark Complete">
                          <IconButton
                            size="small"
                            onClick={() => onComplete(batch)}
                            color="success"
                          >
                            <CompleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                      <Tooltip title="Edit Batch">
                        <IconButton
                          size="small"
                          onClick={() => onEdit(batch)}
                          color="primary"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete Batch">
                        <IconButton
                          size="small"
                          onClick={() => onDelete(batch)}
                          color="error"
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
  );
};

export default BatchTable;
