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
    Paper,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Chip,
    Grid,
    Avatar,
    ButtonGroup,
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    Business,
    AttachMoney,
    People,
    PictureAsPdf,
    TableChart,
} from '@mui/icons-material';
import { customersAPI } from '../services/apiClient';
import { exportCustomersToPDF, exportCustomersToExcel } from '../utils/exportUtils';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [stats, setStats] = useState({ totalCustomers: 0, activeCustomers: 0, totalOutstanding: 0 });
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        creditLimit: 0,
        paymentTerms: 'cash',
        status: 'active',
    });

    useEffect(() => {
        fetchCustomers();
        fetchStats();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await customersAPI.getCustomers();
            setCustomers(response.data.customers || []);
        } catch (error) {
            console.error('Error fetching customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await customersAPI.getCustomerStats();
            setStats(response.data.stats || {});
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleSubmit = async () => {
        try {
            if (editingCustomer) {
                await customersAPI.updateCustomer(editingCustomer._id, formData);
            } else {
                await customersAPI.createCustomer(formData);
            }
            setDialogOpen(false);
            resetForm();
            fetchCustomers();
            fetchStats();
        } catch (error) {
            console.error('Error saving customer:', error);
        }
    };

    const handleEdit = (customer) => {
        setEditingCustomer(customer);
        setFormData({
            name: customer.name,
            phone: customer.phone,
            email: customer.email || '',
            creditLimit: customer.creditLimit,
            paymentTerms: customer.paymentTerms,
            status: customer.status,
        });
        setDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                await customersAPI.deleteCustomer(id);
                fetchCustomers();
                fetchStats();
            } catch (error) {
                console.error('Error deleting customer:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            phone: '',
            email: '',
            creditLimit: 0,
            paymentTerms: 'cash',
            status: 'active',
        });
        setEditingCustomer(null);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Customer Management
            </Typography>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: '#3b82f6' }}>
                                    <Business />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                                        {stats.totalCustomers}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Customers
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: '#10b981' }}>
                                    <People />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                                        {stats.activeCustomers}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Active Customers
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: '#f59e0b' }}>
                                    <AttachMoney />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                                        ₹{stats.totalOutstanding?.toLocaleString() || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Outstanding
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Table */}
            <Card>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">Customers List</Typography>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            {customers.length > 0 && (
                                <ButtonGroup variant="outlined" size="small">
                                    <Button
                                        startIcon={<PictureAsPdf />}
                                        onClick={() => exportCustomersToPDF(customers)}
                                        color="error"
                                    >
                                        PDF
                                    </Button>
                                    <Button
                                        startIcon={<TableChart />}
                                        onClick={() => exportCustomersToExcel(customers)}
                                        color="success"
                                    >
                                        Excel
                                    </Button>
                                </ButtonGroup>
                            )}
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                onClick={() => setDialogOpen(true)}
                            >
                                Add Customer
                            </Button>
                        </Box>
                    </Box>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Phone</TableCell>
                                    <TableCell>Email</TableCell>
                                    <TableCell>Credit Limit</TableCell>
                                    <TableCell>Outstanding</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {customers.map((customer) => (
                                    <TableRow key={customer._id}>
                                        <TableCell>{customer.name}</TableCell>
                                        <TableCell>{customer.phone}</TableCell>
                                        <TableCell>{customer.email || '-'}</TableCell>
                                        <TableCell>₹{customer.creditLimit?.toLocaleString()}</TableCell>
                                        <TableCell>₹{customer.outstandingAmount?.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={customer.status}
                                                color={customer.status === 'active' ? 'success' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <IconButton size="small" onClick={() => handleEdit(customer)}>
                                                <Edit />
                                            </IconButton>
                                            <IconButton size="small" onClick={() => handleDelete(customer._id)}>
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
                <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Phone"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Credit Limit"
                            type="number"
                            value={formData.creditLimit}
                            onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                            fullWidth
                        />
                        <TextField
                            select
                            label="Payment Terms"
                            value={formData.paymentTerms}
                            onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="cash">Cash</MenuItem>
                            <MenuItem value="credit_7days">Credit 7 Days</MenuItem>
                            <MenuItem value="credit_15days">Credit 15 Days</MenuItem>
                            <MenuItem value="credit_30days">Credit 30 Days</MenuItem>
                        </TextField>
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
                        {editingCustomer ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Customers;
