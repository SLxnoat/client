import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Divider,
    Grid
} from '@mui/material';

const InvoicePreviewDialog = ({ open, onClose, onConfirm, order }) => {
    if (!order) return null;

    const calculateSubtotal = () => {
        return order.items.reduce((sum, item) => {
            const qty = item.quantity || item.qtyKg || 0;
            const price = item.unitPrice || 0;
            return sum + (qty * price);
        }, 0);
    };

    const subtotal = calculateSubtotal();
    const discountAmount = (subtotal * (order.discount || 0)) / 100;
    const taxAmount = ((subtotal - discountAmount) * (order.taxRate || 0)) / 100; // Assuming taxRate might be in order, or default 0
    const total = subtotal - discountAmount + taxAmount;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">Invoice Preview</Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        Order #{order.orderNumber || order._id.slice(-6)}
                    </Typography>
                </Box>
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={6}>
                        <Typography variant="subtitle2" color="text.secondary">Bill To:</Typography>
                        <Typography variant="body1" fontWeight="medium">
                            {order.customerName || order.customerId?.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {order.shippingAddress || order.customerId?.address?.street || 'No address provided'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {order.customerPhone || order.customerId?.phone}
                        </Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: 'right' }}>
                        <Typography variant="subtitle2" color="text.secondary">Date:</Typography>
                        <Typography variant="body1">
                            {new Date().toLocaleDateString()}
                        </Typography>
                        <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
                            Payment Terms:
                        </Typography>
                        <Typography variant="body1">
                            {order.paymentTerms || 'Due on Receipt'}
                        </Typography>
                    </Grid>
                </Grid>

                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'grey.50' }}>
                                <TableCell>Item</TableCell>
                                <TableCell align="right">Qty (kg)</TableCell>
                                <TableCell align="right">Price/Unit</TableCell>
                                <TableCell align="right">Total</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {order.items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        {item.productName || item.productId?.name || 'Unknown Product'}
                                    </TableCell>
                                    <TableCell align="right">
                                        {(item.quantity || item.qtyKg || 0).toLocaleString()}
                                    </TableCell>
                                    <TableCell align="right">
                                        ₹{(item.unitPrice || 0).toLocaleString()}
                                    </TableCell>
                                    <TableCell align="right">
                                        ₹{((item.quantity || item.qtyKg || 0) * (item.unitPrice || 0)).toLocaleString()}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Box sx={{ width: '300px' }}>
                        <Box display="flex" justifyContent="space-between" mb={1}>
                            <Typography variant="body2">Subtotal:</Typography>
                            <Typography variant="body2">₹{subtotal.toLocaleString()}</Typography>
                        </Box>
                        {order.discount > 0 && (
                            <Box display="flex" justifyContent="space-between" mb={1} color="error.main">
                                <Typography variant="body2">Discount ({order.discount}%):</Typography>
                                <Typography variant="body2">-₹{discountAmount.toLocaleString()}</Typography>
                            </Box>
                        )}
                        <Divider sx={{ my: 1 }} />
                        <Box display="flex" justifyContent="space-between">
                            <Typography variant="subtitle1" fontWeight="bold">Total:</Typography>
                            <Typography variant="subtitle1" fontWeight="bold" color="primary">
                                ₹{total.toLocaleString()}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={onConfirm} variant="contained" color="primary">
                    Generate Invoice
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default InvoicePreviewDialog;
