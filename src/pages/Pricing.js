import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    IconButton,
    Chip,
} from '@mui/material';
import { Add, Edit, Delete, History } from '@mui/icons-material';
import { pricingAPI, inventoryAPI } from '../services/apiClient';

const Pricing = () => {
    const [pricing, setPricing] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingPrice, setEditingPrice] = useState(null);
    const [formData, setFormData] = useState({
        product: '',
        productName: '',
        pricePerKg: 0,
        effectiveFrom: new Date().toISOString().split('T')[0],
        status: 'active',
        discountPercentage: 0,
    });

    useEffect(() => {
        fetchPricing();
        fetchInventory();
    }, []);

    const fetchPricing = async () => {
        try {
            const response = await pricingAPI.getPricings();
            setPricing(response.data.pricing || []);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const fetchInventory = async () => {
        try {
            const response = await inventoryAPI.getInventory();
            setInventory(response.data.items || []);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleSubmit = async () => {
        try {
            if (editingPrice) {
                await pricingAPI.updatePricing(editingPrice._id, formData);
            } else {
                await pricingAPI.createPricing(formData);
            }
            setDialogOpen(false);
            resetForm();
            fetchPricing();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleEdit = (price) => {
        setEditingPrice(price);
        setFormData({
            product: price.product._id || price.product,
            productName: price.productName,
            pricePerKg: price.pricePerKg,
            effectiveFrom: new Date(price.effectiveFrom).toISOString().split('T')[0],
            status: price.status,
            discountPercentage: price.discountPercentage || 0,
        });
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await pricingAPI.deletePricing(id);
                fetchPricing();
            } catch (error) {
                console.error('Error:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            product: '',
            productName: '',
            pricePerKg: 0,
            effectiveFrom: new Date().toISOString().split('T')[0],
            status: 'active',
            discountPercentage: 0,
        });
        setEditingPrice(null);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Pricing Management
            </Typography>

            <Card>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="h6">Price List</Typography>
                        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
                            Add Pricing
                        </Button>
                    </Box>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Product</TableCell>
                                    <TableCell>Price per Kg</TableCell>
                                    <TableCell>Discount</TableCell>
                                    <TableCell>Effective From</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {pricing.map((price) => (
                                    <TableRow key={price._id}>
                                        <TableCell>{price.productName}</TableCell>
                                        <TableCell>₹{price.pricePerKg}</TableCell>
                                        <TableCell>{price.discountPercentage || 0}%</TableCell>
                                        <TableCell>{new Date(price.effectiveFrom).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={price.status}
                                                color={price.status === 'active' ? 'success' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <IconButton size="small" onClick={() => handleEdit(price)}>
                                                <Edit />
                                            </IconButton>
                                            <IconButton size="small" onClick={() => handleDelete(price._id)}>
                                                <Delete />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            {/* Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editingPrice ? 'Edit Pricing' : 'Add Pricing'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            select
                            label="Product"
                            value={formData.product}
                            onChange={(e) => {
                                const selected = inventory.find(i => i._id === e.target.value);
                                setFormData({
                                    ...formData,
                                    product: e.target.value,
                                    productName: selected?.name || ''
                                });
                            }}
                            fullWidth
                        >
                            {inventory.map((item) => (
                                <MenuItem key={item._id} value={item._id}>{item.name}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Price per Kg"
                            type="number"
                            value={formData.pricePerKg}
                            onChange={(e) => setFormData({ ...formData, pricePerKg: Number(e.target.value) })}
                            fullWidth
                        />
                        <TextField
                            label="Discount %"
                            type="number"
                            value={formData.discountPercentage}
                            onChange={(e) => setFormData({ ...formData, discountPercentage: Number(e.target.value) })}
                            fullWidth
                        />
                        <TextField
                            label="Effective From"
                            type="date"
                            value={formData.effectiveFrom}
                            onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            select
                            label="Status"
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="active">Active</MenuItem>
                            <MenuItem value="inactive">Inactive</MenuItem>
                        </TextField>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingPrice ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Pricing;
