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
    Grid,
    IconButton,
    Chip,
    Tabs,
    Tab,
    Paper,
    InputAdornment,
    Alert,
    Snackbar
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Receipt as InvoiceIcon,
    TrendingUp as ProfitIcon,
    AccountBalance as FinanceIcon,
    Group as CustomerIcon,
    Description as ReportIcon,
    Payment as PaymentIcon
} from '@mui/icons-material';
import { accountingAPI } from '../services/apiClient';
import PageWrapper from '../components/layout/PageWrapper';

const Accounting = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [expenses, setExpenses] = useState([]);
    const [summary, setSummary] = useState([]);
    const [financialOverview, setFinancialOverview] = useState({});
    const [invoices, setInvoices] = useState([]);
    const [customerBalances, setCustomerBalances] = useState([]);
    const [loanSummary, setLoanSummary] = useState({});
    const [costAnalysis, setCostAnalysis] = useState({});
    const [profitAnalysis, setProfitAnalysis] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Dialog states
    const [expenseDialog, setExpenseDialog] = useState(false);
    const [paymentDialog, setPaymentDialog] = useState(false);
    const [loanDialog, setLoanDialog] = useState(false);

    // Form states
    const [expenseForm, setExpenseForm] = useState({
        type: 'fuel',
        amount: '',
        description: '',
        category: 'operational',
        paymentMethod: 'cash',
        paymentStatus: 'paid',
        vendor: { name: '', contact: '', invoiceNumber: '' },
        notes: ''
    });

    const [paymentForm, setPaymentForm] = useState({
        invoiceId: '',
        amount: '',
        paymentMethod: 'cash',
        notes: ''
    });

    const [loanForm, setLoanForm] = useState({
        loanAmount: '',
        borrowerName: '',
        interestRate: '',
        repaymentPeriodMonths: '',
        purpose: ''
    });

    useEffect(() => {
        loadDataForTab(activeTab);
    }, [activeTab]);

    const loadDataForTab = async (tabIndex) => {
        setLoading(true);
        try {
            switch (tabIndex) {
                case 0: // Financial Dashboard
                    await loadFinancialOverview();
                    break;
                case 1: // Invoice Management
                    await loadInvoices();
                    break;
                case 2: // Expenses
                    await loadExpensesAndSummary();
                    break;
                case 3: // Payments & Balances
                    await loadCustomerBalances();
                    break;
                case 4: // Loans & Liabilities
                    await loadLoanSummary();
                    break;
                case 5: // Analysis & Reports
                    await loadCostAnalysis();
                    await loadProfitAnalysis();
                    break;
                default:
                    break;
            }
        } catch (error) {
            showSnackbar('Error loading data', 'error');
        }
        setLoading(false);
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const loadFinancialOverview = async () => {
        const response = await accountingAPI.getFinancialOverview();
        setFinancialOverview(response.data.financialOverview);
    };

    const loadInvoices = async () => {
        const response = await accountingAPI.getInvoices();
        setInvoices(response.data.invoices);
    };

    const loadExpensesAndSummary = async () => {
        const [expensesRes, summaryRes] = await Promise.all([
            accountingAPI.getExpenses(),
            accountingAPI.getExpenseSummary()
        ]);
        setExpenses(expensesRes.data.expenses);
        setSummary(summaryRes.data.summary);
    };

    const loadCustomerBalances = async () => {
        const response = await accountingAPI.getCustomerBalances();
        setCustomerBalances(response.data.customerBalances);
    };

    const loadLoanSummary = async () => {
        const response = await accountingAPI.getLoanSummary();
        setLoanSummary(response.data);
    };

    const loadCostAnalysis = async () => {
        const currentDate = new Date();
        const response = await accountingAPI.getCostPerKgAnalysis({
            month: currentDate.getMonth() + 1,
            year: currentDate.getFullYear()
        });
        setCostAnalysis(response.data.analysis);
    };

    const loadProfitAnalysis = async () => {
        const response = await accountingAPI.getProfitByProduct();
        setProfitAnalysis(response.data.profitabilityAnalysis);
    };

    const handleExpenseSubmit = async () => {
        try {
            await accountingAPI.createExpense(expenseForm);
            setExpenseDialog(false);
            showSnackbar('Expense added successfully');
            loadExpensesAndSummary();
            resetExpenseForm();
        } catch (error) {
            showSnackbar('Error adding expense', 'error');
        }
    };

    const handlePaymentSubmit = async () => {
        try {
            await accountingAPI.recordInvoicePayment(paymentForm.invoiceId, paymentForm);
            setPaymentDialog(false);
            showSnackbar('Payment recorded successfully');
            loadInvoices();
            loadCustomerBalances();
            resetPaymentForm();
        } catch (error) {
            showSnackbar('Error recording payment', 'error');
        }
    };

    const handleLoanSubmit = async () => {
        try {
            await accountingAPI.recordLoan(loanForm);
            setLoanDialog(false);
            showSnackbar('Loan recorded successfully');
            loadLoanSummary();
            resetLoanForm();
        } catch (error) {
            showSnackbar('Error recording loan', 'error');
        }
    };

    const handleInvoiceEdit = async (invoiceId, updates) => {
        try {
            await accountingAPI.editInvoice(invoiceId, updates);
            showSnackbar('Invoice updated successfully');
            loadInvoices();
        } catch (error) {
            showSnackbar('Error updating invoice', 'error');
        }
    };

    const resetExpenseForm = () => {
        setExpenseForm({
            type: 'fuel',
            amount: '',
            description: '',
            category: 'operational',
            paymentMethod: 'cash',
            paymentStatus: 'paid',
            vendor: { name: '', contact: '', invoiceNumber: '' },
            notes: ''
        });
    };

    const resetPaymentForm = () => {
        setPaymentForm({
            invoiceId: '',
            amount: '',
            paymentMethod: 'cash',
            notes: ''
        });
    };

    const resetLoanForm = () => {
        setLoanForm({
            loanAmount: '',
            borrowerName: '',
            interestRate: '',
            repaymentPeriodMonths: '',
            purpose: ''
        });
    };

    const tabs = [
        { label: 'Financial Dashboard', icon: <FinanceIcon /> },
        { label: 'Invoice Management', icon: <InvoiceIcon /> },
        { label: 'Expenses & Purchases', icon: <PaymentIcon /> },
        { label: 'Customer Balances', icon: <CustomerIcon /> },
        { label: 'Loans & Liabilities', icon: <ReportIcon /> },
        { label: 'Analysis & Reports', icon: <ProfitIcon /> }
    ];

    return (
        <PageWrapper sx={{ py: 0 }}>
            <Box sx={{ py: 3 }}>
                <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <FinanceIcon />
                    Accounting & Finance Management
                </Typography>

                <Paper sx={{ mt: 3 }}>
                    <Tabs
                        value={activeTab}
                        onChange={(e, newValue) => setActiveTab(newValue)}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{ borderBottom: 1, borderColor: 'divider' }}
                    >
                        {tabs.map((tab, index) => (
                            <Tab key={index} icon={tab.icon} label={tab.label} />
                        ))}
                    </Tabs>

                    <Box sx={{ p: 3 }}>
                        {/* Financial Dashboard */}
                        {activeTab === 0 && (
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={3}>
                                    <Card>
                                        <CardContent>
                                            <Typography color="textSecondary">Monthly Sales</Typography>
                                            <Typography variant="h4" color="success.main">
                                                ₹{financialOverview.totalMonthlySales?.toLocaleString() || '0'}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <Card>
                                        <CardContent>
                                            <Typography color="textSecondary">Monthly Expenses</Typography>
                                            <Typography variant="h4" color="error.main">
                                                ₹{financialOverview.totalMonthlyExpenses?.toLocaleString() || '0'}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <Card>
                                        <CardContent>
                                            <Typography color="textSecondary">Profit/Loss</Typography>
                                            <Typography variant="h4" color={financialOverview.profitLoss >= 0 ? 'success.main' : 'error.main'}>
                                                ₹{financialOverview.profitLoss?.toLocaleString() || '0'}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <Card>
                                        <CardContent>
                                            <Typography color="textSecondary">Outstanding Payments</Typography>
                                            <Typography variant="h4" color="warning.main">
                                                ₹{financialOverview.outstandingCustomerPayments?.toLocaleString() || '0'}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Cost Analysis */}
                                <Grid item xs={12} md={6}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="h6" gutterBottom>Cost Analysis</Typography>
                                            <Typography variant="body2">
                                                Cost per kg: ₹{costAnalysis?.costPerKg || 'N/A'}
                                            </Typography>
                                            <Typography variant="body2">
                                                Total Output: {costAnalysis?.totalOutputKg || 0} kg
                                            </Typography>
                                            <Typography variant="body2">
                                                Total Costs: ₹{costAnalysis?.totalCosts?.toLocaleString() || '0'}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}

                        {/* Invoice Management */}
                        {activeTab === 1 && (
                            <>
                                <Button variant="contained" startIcon={<AddIcon />} color="primary" sx={{ mb: 2 }}>
                                    Manage Invoices
                                </Button>
                                <TableContainer component={Card}>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Invoice #</TableCell>
                                                <TableCell>Customer</TableCell>
                                                <TableCell>Date</TableCell>
                                                <TableCell align="right">Amount</TableCell>
                                                <TableCell>Status</TableCell>
                                                <TableCell>Payment Status</TableCell>
                                                <TableCell align="center">Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {invoices.map((invoice) => (
                                                <TableRow key={invoice._id}>
                                                    <TableCell>{invoice.invoiceNumber}</TableCell>
                                                    <TableCell>{invoice.customerName}</TableCell>
                                                    <TableCell>{new Date(invoice.invoiceDate).toLocaleDateString()}</TableCell>
                                                    <TableCell align="right">₹{invoice.totalAmount.toLocaleString()}</TableCell>
                                                    <TableCell>
                                                        <Chip label={invoice.status} size="small" color="primary" />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={invoice.paymentStatus}
                                                            size="small"
                                                            color={
                                                                invoice.paymentStatus === 'paid' ? 'success' :
                                                                invoice.paymentStatus === 'partially_paid' ? 'warning' : 'error'
                                                            }
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => {
                                                                setPaymentForm({ ...paymentForm, invoiceId: invoice._id });
                                                                setPaymentDialog(true);
                                                            }}
                                                        >
                                                            <PaymentIcon />
                                                        </IconButton>
                                                        <IconButton size="small">
                                                            <EditIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </>
                        )}

                        {/* Expenses & Purchases */}
                        {activeTab === 2 && (
                            <>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={() => setExpenseDialog(true)}
                                    sx={{ mb: 2 }}
                                >
                                    Add Expense
                                </Button>

                                {/* Expense Summary Cards */}
                                <Grid container spacing={2} sx={{ mb: 3 }}>
                                    {summary.map((item, index) => (
                                        <Grid item xs={12} sm={6} md={3} key={index}>
                                            <Card>
                                                <CardContent>
                                                    <Typography color="textSecondary" gutterBottom>
                                                        {item._id}
                                                    </Typography>
                                                    <Typography variant="h6">
                                                        ₹{item.totalAmount.toLocaleString()}
                                                    </Typography>
                                                    <Typography variant="body2">
                                                        {item.count} transactions
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>

                                <TableContainer component={Card}>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Date</TableCell>
                                                <TableCell>Type</TableCell>
                                                <TableCell>Description</TableCell>
                                                <TableCell>Category</TableCell>
                                                <TableCell align="right">Amount</TableCell>
                                                <TableCell>Status</TableCell>
                                                <TableCell align="center">Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {expenses.map((expense) => (
                                                <TableRow key={expense._id}>
                                                    <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                                                    <TableCell>{expense.type}</TableCell>
                                                    <TableCell>{expense.description}</TableCell>
                                                    <TableCell>
                                                        <Chip label={expense.category} size="small" />
                                                    </TableCell>
                                                    <TableCell align="right">₹{expense.amount.toLocaleString()}</TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={expense.paymentStatus}
                                                            color={expense.paymentStatus === 'paid' ? 'success' : 'warning'}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <IconButton
                                                            onClick={() => {
                                                                if (window.confirm('Delete this expense?')) {
                                                                    accountingAPI.deleteExpense(expense._id).then(() => {
                                                                        showSnackbar('Expense deleted');
                                                                        loadExpensesAndSummary();
                                                                    });
                                                                }
                                                            }}
                                                            color="error"
                                                            size="small"
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </>
                        )}

                        {/* Customer Balances */}
                        {activeTab === 3 && (
                            <>
                                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                                    Outstanding Customer Balances
                                </Typography>
                                <TableContainer component={Card}>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Customer</TableCell>
                                                <TableCell align="right">Outstanding Amount</TableCell>
                                                <TableCell align="right">Paid Amount</TableCell>
                                                <TableCell>Invoice Count</TableCell>
                                                <TableCell align="center">Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {customerBalances.map((balance, index) => (
                                                <TableRow key={index}>
                                                    <TableCell>{balance.customerName || 'N/A'}</TableCell>
                                                    <TableCell align="right">
                                                        <Typography color="error.main">
                                                            ₹{balance.outstandingAmount?.toLocaleString() || '0'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <Typography color="success.main">
                                                            ₹{balance.paidAmount?.toLocaleString() || '0'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>{balance.invoiceCount}</TableCell>
                                                    <TableCell align="center">
                                                        <Button size="small" variant="outlined">
                                                            Send Reminder
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </>
                        )}

                        {/* Loans & Liabilities */}
                        {activeTab === 4 && (
                            <>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={() => setLoanDialog(true)}
                                    sx={{ mb: 2 }}
                                >
                                    Record New Loan
                                </Button>

                                <Grid container spacing={3} sx={{ mb: 3 }}>
                                    <Grid item xs={12} md={4}>
                                        <Card>
                                            <CardContent>
                                                <Typography color="textSecondary">Total Loans</Typography>
                                                <Typography variant="h4">
                                                    {loanSummary.totalLoans || 0}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <Card>
                                            <CardContent>
                                                <Typography color="textSecondary">Total Outstanding</Typography>
                                                <Typography variant="h4" color="error.main">
                                                    ₹{loanSummary.totalOutstanding?.toLocaleString() || '0'}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <Card>
                                            <CardContent>
                                                <Typography color="textSecondary">Monthly Payments</Typography>
                                                <Typography variant="h4" color="warning.main">
                                                    ₹{loanSummary.monthlyPaymentLoad?.toLocaleString() || '0'}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>

                                <TableContainer component={Card}>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Borrower</TableCell>
                                                <TableCell>Purpose</TableCell>
                                                <TableCell align="right">Amount</TableCell>
                                                <TableCell align="right">Outstanding</TableCell>
                                                <TableCell align="right">Monthly Interest</TableCell>
                                                <TableCell align="center">Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {loanSummary.loans?.map((loan) => (
                                                <TableRow key={loan._id}>
                                                    <TableCell>{loan.loanDetails?.borrowerName}</TableCell>
                                                    <TableCell>{loan.description}</TableCell>
                                                    <TableCell align="right">₹{loan.amount?.toLocaleString()}</TableCell>
                                                    <TableCell align="right">
                                                        <Typography color="error.main">
                                                            ₹{loan.loanDetails?.outstandingAmount?.toLocaleString() || '0'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        ₹{loan.loanDetails?.monthlyInterest?.toLocaleString() || '0'}
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Button size="small" variant="outlined">
                                                            Record Payment
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </>
                        )}

                        {/* Analysis & Reports */}
                        {activeTab === 5 && (
                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="h6" gutterBottom>
                                                Product Profitability Analysis
                                            </Typography>
                                            <TableContainer>
                                                <Table size="small">
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell>Product</TableCell>
                                                            <TableCell align="right">Revenue</TableCell>
                                                            <TableCell align="right">Quantity Sold</TableCell>
                                                            <TableCell align="right">Avg Price/kg</TableCell>
                                                            <TableCell align="center">Margin%</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {profitAnalysis.map((product, index) => (
                                                            <TableRow key={index}>
                                                                <TableCell>{product.productName}</TableCell>
                                                                <TableCell align="right">
                                                                    ₹{product.totalRevenue?.toLocaleString() || '0'}
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    {product.totalQuantity?.toLocaleString() || '0'} kg
                                                                </TableCell>
                                                                <TableCell align="right">
                                                                    ₹{product.averagePricePerKg?.toFixed(2) || '0'}
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    {product.estimatedProfitMargin || 0}%
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="h6" gutterBottom>
                                                Export Reports
                                            </Typography>
                                            <Grid container spacing={2}>
                                                <Grid item xs={6}>
                                                    <Button variant="outlined" fullWidth>
                                                        Sales Report
                                                    </Button>
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <Button variant="outlined" fullWidth>
                                                        Expense Report
                                                    </Button>
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <Button variant="outlined" fullWidth>
                                                        Profit & Loss
                                                    </Button>
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <Button variant="outlined" fullWidth>
                                                        Balance Sheet
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </Paper>

                {/* Expense Dialog */}
                <Dialog open={expenseDialog} onClose={() => setExpenseDialog(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Add New Expense</DialogTitle>
                    <DialogContent>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Type"
                                    value={expenseForm.type}
                                    onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}
                                >
                                    {['fuel', 'utilities', 'repair', 'maintenance', 'salary', 'supplies', 'transport', 'insurance', 'taxes', 'other'].map((type) => (
                                        <MenuItem key={type} value={type}>{type}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Category"
                                    value={expenseForm.category}
                                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                                >
                                    {['operational', 'maintenance', 'administrative', 'production', 'marketing'].map((cat) => (
                                        <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Amount"
                                    type="number"
                                    value={expenseForm.amount}
                                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Description"
                                    multiline
                                    rows={2}
                                    value={expenseForm.description}
                                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Payment Method"
                                    value={expenseForm.paymentMethod}
                                    onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
                                >
                                    {['cash', 'bank_transfer', 'cheque', 'credit_card'].map((method) => (
                                        <MenuItem key={method} value={method}>{method}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Payment Status"
                                    value={expenseForm.paymentStatus}
                                    onChange={(e) => setExpenseForm({ ...expenseForm, paymentStatus: e.target.value })}
                                >
                                    {['pending', 'paid', 'reimbursed'].map((status) => (
                                        <MenuItem key={status} value={status}>{status}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setExpenseDialog(false)}>Cancel</Button>
                        <Button onClick={handleExpenseSubmit} variant="contained">
                            Add Expense
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Payment Dialog */}
                <Dialog open={paymentDialog} onClose={() => setPaymentDialog(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Record Payment</DialogTitle>
                    <DialogContent>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Amount"
                                    type="number"
                                    value={paymentForm.amount}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Payment Method"
                                    value={paymentForm.paymentMethod}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                                >
                                    {['cash', 'cheque', 'bank_transfer', 'online'].map((method) => (
                                        <MenuItem key={method} value={method}>{method}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Notes"
                                    multiline
                                    rows={2}
                                    value={paymentForm.notes}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setPaymentDialog(false)}>Cancel</Button>
                        <Button onClick={handlePaymentSubmit} variant="contained">
                            Record Payment
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Loan Dialog */}
                <Dialog open={loanDialog} onClose={() => setLoanDialog(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Record New Loan</DialogTitle>
                    <DialogContent>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Loan Amount"
                                    type="number"
                                    value={loanForm.loanAmount}
                                    onChange={(e) => setLoanForm({ ...loanForm, loanAmount: e.target.value })}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Borrower Name"
                                    value={loanForm.borrowerName}
                                    onChange={(e) => setLoanForm({ ...loanForm, borrowerName: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Interest Rate (%)"
                                    type="number"
                                    value={loanForm.interestRate}
                                    onChange={(e) => setLoanForm({ ...loanForm, interestRate: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Repayment Period (Months)"
                                    type="number"
                                    value={loanForm.repaymentPeriodMonths}
                                    onChange={(e) => setLoanForm({ ...loanForm, repaymentPeriodMonths: e.target.value })}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Purpose"
                                    value={loanForm.purpose}
                                    onChange={(e) => setLoanForm({ ...loanForm, purpose: e.target.value })}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setLoanDialog(false)}>Cancel</Button>
                        <Button onClick={handleLoanSubmit} variant="contained">
                            Record Loan
                        </Button>
                    </DialogActions>
                </Dialog>

                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    <Alert
                        onClose={() => setSnackbar({ ...snackbar, open: false })}
                        severity={snackbar.severity}
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </Box>
        </PageWrapper>
    );
};

export default Accounting;
