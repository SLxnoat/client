import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Typography,
    Box,
    Chip,
    LinearProgress,
    Alert
} from '@mui/material';
import { inventoryMovementsAPI } from '../../services/apiClient';

const StockHistoryDialog = ({ open, onClose, item }) => {
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open && item?._id) {
            fetchHistory();
        }
    }, [open, item]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await inventoryMovementsAPI.getProductHistory(item._id);
            setMovements(response.data.movements || []);
        } catch (err) {
            console.error('Failed to fetch stock history:', err);
            setError('Failed to load stock history.');
        } finally {
            setLoading(false);
        }
    };

    const getMovementColor = (type) => {
        switch (type) {
            case 'IN':
            case 'PRODUCTION_OUTPUT':
            case 'PURCHASE':
            case 'RETURN':
                return 'success';
            case 'OUT':
            case 'PRODUCTION_INPUT':
            case 'SALES':
            case 'WASTAGE':
                return 'error';
            case 'ADJUSTMENT':
                return 'warning';
            default:
                return 'default';
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">Stock History</Typography>
                    {item && (
                        <Chip
                            label={item.name || item.productName}
                            color="primary"
                            variant="outlined"
                        />
                    )}
                </Box>
            </DialogTitle>
            <DialogContent dividers>
                {loading && <LinearProgress sx={{ mb: 2 }} />}

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {!loading && !error && movements.length === 0 && (
                    <Typography align="center" color="text.secondary" sx={{ py: 4 }}>
                        No stock movements found for this item.
                    </Typography>
                )}

                {!loading && !error && movements.length > 0 && (
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Type</TableCell>
                                    <TableCell align="right">Quantity</TableCell>
                                    <TableCell align="right">Balance</TableCell>
                                    <TableCell>Reference</TableCell>
                                    <TableCell>Reason/Notes</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {movements.map((move) => (
                                    <TableRow key={move._id} hover>
                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                            {formatDateTime(move.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={move.type}
                                                size="small"
                                                color={getMovementColor(move.type)}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell align="right" sx={{
                                            color: move.quantity > 0 ? 'success.main' : 'error.main',
                                            fontWeight: 'medium'
                                        }}>
                                            {move.quantity > 0 ? '+' : ''}{move.quantity} {item?.unit || 'kg'}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                            {move.balanceAfter} {item?.unit || 'kg'}
                                        </TableCell>
                                        <TableCell>
                                            {move.referenceModel ? `${move.referenceModel}: ` : ''}
                                            {move.referenceId || 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            {move.reason || move.notes || '—'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default StockHistoryDialog;
