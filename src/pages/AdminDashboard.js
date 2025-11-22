import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Avatar,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
    LinearProgress,
    Chip,
    Paper,
} from '@mui/material';
import {
    People,
    Inventory,
    AttachMoney,
    ShoppingCart,
    Factory,
    TrendingUp,
    TrendingDown,
    Warning,
    CheckCircle,
    LocalShipping,
    Assignment,
} from '@mui/icons-material';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI, usersAPI, inventoryAPI, activityLogsAPI, settingsAPI } from '../services/apiClient';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalInventory: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        activeOrders: 0,
        batchCount: 0,
        inventoryValue: 0,
    });
    const [currencySymbol, setCurrencySymbol] = useState('Rs'); // Default to Rs until loaded
    const [chartData, setChartData] = useState({
        production: [],
        sales: [],
        financial: [],
        inventory: [],
    });
    const [activityLogs, setActivityLogs] = useState([]);
    const [systemHealth, setSystemHealth] = useState({
        productionStatus: 'active',
        inventoryStatus: 'normal',
        salesStatus: 'active',
        overallHealth: 'excellent'
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Helper function to get status chip color
    const getStatusColor = (status) => {
        const lowerStatus = status?.toLowerCase();
        switch (lowerStatus) {
            case 'active':
            case 'normal':
            case 'excellent':
                return 'success';
            case 'good':
            case 'warning':
                return 'warning';
            case 'critical':
            case 'idle':
            case 'slow':
            case 'fair':
            case 'poor':
                return 'error';
            default:
                return 'info';
        }
    };

    // Helper function to capitalize first letter
    const capitalizeFirst = (str) => {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    };

    // Utility function to get icon based on module and action
    const getActivityIcon = (module, action) => {
        // Check action first for specific actions
        if (action === 'LOGIN') return <CheckCircle color="success" />;
        if (action === 'CREATE_BATCH' || action === 'COMPLETE_BATCH') return <Factory color="success" />;
        if (action === 'GENERATE_INVOICE') return <CheckCircle color="success" />;
        if (action === 'PURCHASE_ORDER') return <LocalShipping color="info" />;

        // Then check module for general icons
        switch (module) {
            case 'USERS':
            case 'AUTH':
                return <People color="primary" />;
            case 'PRODUCTION':
                return <Factory color="success" />;
            case 'INVENTORY':
                return <Warning color="warning" />;
            case 'SALES':
                return <CheckCircle color="success" />;
            case 'PROCUREMENT':
                return <LocalShipping color="info" />;
            case 'ACCOUNTING':
                return <AttachMoney color="success" />;
            default:
                return <Assignment color="primary" />;
        }
    };

    // Utility function to format relative time
    const getRelativeTime = (timestamp) => {
        const now = new Date();
        const past = new Date(timestamp);
        const diffMs = now - past;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        return past.toLocaleDateString();
    };

    const fetchActivityLogs = async () => {
        try {
            const response = await activityLogsAPI.getActivityLogs({ limit: 5 });
            if (response.data?.success && response.data?.logs) {
                setActivityLogs(response.data.logs);
            }
        } catch (error) {
            console.error('Error fetching activity logs:', error);
            // Keep empty array on error
        }
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch comprehensive dashboard data including activity logs
            const [overview, users, inventory, productionStats, salesStats, financialSummary, inventoryStatus, settings] =
                await Promise.all([
                    dashboardAPI.getOverview().catch(() => ({ data: { overview: {} } })),
                    usersAPI.getUserStats().catch(() => ({ data: { totalUsers: 0 } })),
                    inventoryAPI.getSummary().catch(() => ({ data: {} })),
                    dashboardAPI.getProductionStats().catch(() => ({ data: { production: {} } })),
                    dashboardAPI.getSalesStats().catch(() => ({ data: { sales: {} } })),
                    dashboardAPI.getFinancialSummary().catch(() => ({ data: { financial: {} } })),
                    dashboardAPI.getInventoryStatus().catch(() => ({ data: { inventory: {} } })),
                    settingsAPI.getMillSettings().catch(() => ({ data: { currencySymbol: 'Rs' } })),
                ]);

            // Set currency symbol
            if (settings?.data?.currencySymbol) {
                setCurrencySymbol(settings.data.currencySymbol);
            }

            // Fetch activity logs separately
            await fetchActivityLogs();

            // Set statistics with trends
            const overviewData = overview.data?.overview || {};
            const trends = overviewData.trends || {};

            setStats({
                totalUsers: users.data?.totalUsers || 0,
                totalInventory: overviewData.inventoryWeight || 0,
                totalRevenue: overviewData.totalRevenue || 0,
                totalExpenses: overviewData.totalExpenses || 0,
                activeOrders: overviewData.activeOrders || 0,
                batchCount: overviewData.batchCount || 0,
                inventoryValue: overviewData.inventoryValue || 0,
                trends: trends
            });

            // Set system health
            if (overviewData.systemHealth) {
                setSystemHealth(overviewData.systemHealth);
            }

            // Prepare chart data
            // Production chart data
            const productionData =
                productionStats.data?.production?.batchesByMonth?.map((item) => ({
                    name: `${item._id.month}/${item._id.year}`,
                    batches: item.count,
                    input: Math.round(item.totalInput),
                    output: Math.round(item.totalOutput),
                })) || [];

            // Sales chart data
            const salesData =
                salesStats.data?.sales?.salesByMonth?.map((item) => ({
                    name: `${item._id.month}/${item._id.year}`,
                    orders: item.count,
                    amount: Math.round(item.totalAmount),
                })) || [];

            // Financial chart data
            const financialData =
                financialSummary.data?.financial?.expensesTrend?.map((item) => ({
                    name: `${item._id.month}/${item._id.year}`,
                    expenses: Math.round(item.totalAmount),
                    count: item.count,
                })) || [];

            // Inventory distribution data
            const inventoryData =
                inventoryStatus.data?.inventory?.finishedGoods?.map((item, index) => ({
                    name: `${item._id.paddyType || 'Unknown'} - ${item._id.riceGrade || 'N/A'}`,
                    value: Math.round(item.totalWeight),
                    count: item.count,
                })) || [];

            setChartData({
                production: productionData,
                sales: salesData,
                financial: financialData,
                inventory: inventoryData.slice(0, 6), // Top 6 items
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const quickStats = [
        {
            title: 'Total Revenue',
            value: `${currencySymbol}${stats.totalRevenue.toLocaleString()}`,
            icon: <AttachMoney />,
            color: '#10b981',
            change: stats.trends?.revenue ? `${stats.trends.revenue.direction === 'up' ? '+' : stats.trends.revenue.direction === 'down' ? '-' : ''}${stats.trends.revenue.value}%` : '0%',
            trend: stats.trends?.revenue?.direction || 'neutral',
            link: '/accounting',
        },
        {
            title: 'Total Expenses',
            value: `${currencySymbol}${stats.totalExpenses.toLocaleString()}`,
            icon: <TrendingDown />,
            color: '#ef4444',
            change: stats.trends?.expenses ? `${stats.trends.expenses.direction === 'up' ? '+' : stats.trends.expenses.direction === 'down' ? '-' : ''}${stats.trends.expenses.value}%` : '0%',
            trend: stats.trends?.expenses?.direction || 'neutral',
            link: '/accounting',
        },
        {
            title: 'Active Orders',
            value: stats.activeOrders,
            icon: <ShoppingCart />,
            color: '#3b82f6',
            change: stats.trends?.orders ? `${stats.trends.orders.direction === 'up' ? '+' : stats.trends.orders.direction === 'down' ? '-' : ''}${stats.trends.orders.value}%` : '0%',
            trend: stats.trends?.orders?.direction || 'neutral',
            link: '/sales',
        },
        {
            title: 'Production Batches',
            value: stats.batchCount,
            icon: <Factory />,
            color: '#8b5cf6',
            change: stats.trends?.batches ? `${stats.trends.batches.direction === 'up' ? '+' : stats.trends.batches.direction === 'down' ? '-' : ''}${stats.trends.batches.value}%` : '0%',
            trend: stats.trends?.batches?.direction || 'neutral',
            link: '/production',
        },
        {
            title: 'Inventory Value',
            value: `${currencySymbol}${stats.inventoryValue.toLocaleString()}`,
            icon: <Inventory />,
            color: '#f59e0b',
            change: stats.trends?.inventoryValue ? `${stats.trends.inventoryValue.direction === 'up' ? '+' : stats.trends.inventoryValue.direction === 'down' ? '-' : ''}${stats.trends.inventoryValue.value}%` : '0%',
            trend: stats.trends?.inventoryValue?.direction || 'neutral',
            link: '/inventory',
        },
        {
            title: 'Total Users',
            value: stats.totalUsers,
            icon: <People />,
            color: '#06b6d4',
            change: '—',
            trend: 'neutral',
            link: '/users',
        },
    ];

    // Map activity logs to display format
    const recentActivity = activityLogs.map((log) => ({
        text: log.description,
        time: getRelativeTime(log.createdAt),
        icon: getActivityIcon(log.module, log.action),
    }));

    if (loading) {
        return (
            <Box>
                <LinearProgress />
                <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
                    Loading dashboard data...
                </Typography>
            </Box>
        );
    }

    return (
        <>
            {/* Header */}
            <Box sx={{ mb: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    Admin Dashboard
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Complete control center for Rice Mill ERP
                </Typography>
            </Box>

            {/* Quick Stats Grid */}
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {quickStats.map((stat, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }} key={index}>
                        <Card
                            onClick={() => navigate(stat.link)}
                            sx={{ cursor: 'pointer' }}
                        >
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Avatar sx={{ bgcolor: stat.color, width: 40, height: 40 }}>{stat.icon}</Avatar>
                                    <Chip
                                        size="small"
                                        label={stat.change}
                                        color={stat.trend === 'up' ? 'success' : 'error'}
                                        icon={
                                            stat.trend === 'up' ? <TrendingUp fontSize="small" /> :
                                                stat.trend === 'down' ? <TrendingDown fontSize="small" /> : null
                                        }
                                    />
                                </Box>
                                <Typography variant="h5" sx={{ fontWeight: 700, mt: 2, mb: 0.5 }}>
                                    {stat.value}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {stat.title}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Charts Grid */}
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {/* Production Trends */}
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                                Production Trends
                            </Typography>
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={chartData.production}>
                                    <defs>
                                        <linearGradient id="colorInput" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorOutput" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Area
                                        type="monotone"
                                        dataKey="input"
                                        stroke="#8b5cf6"
                                        fillOpacity={1}
                                        fill="url(#colorInput)"
                                        name="Input (kg)"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="output"
                                        stroke="#10b981"
                                        fillOpacity={1}
                                        fill="url(#colorOutput)"
                                        name="Output (kg)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Sales Trends */}
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                                Sales Trends
                            </Typography>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={chartData.sales}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis yAxisId="left" />
                                    <YAxis yAxisId="right" orientation="right" />
                                    <Tooltip />
                                    <Legend />
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="orders"
                                        stroke="#3b82f6"
                                        strokeWidth={2}
                                        name="Orders"
                                    />
                                    <Line
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="amount"
                                        stroke="#10b981"
                                        strokeWidth={2}
                                        name="Amount (${currencySymbol})"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Expense Trends */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                                Monthly Expenses
                            </Typography>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={chartData.financial}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="expenses" fill="#ef4444" name="Expenses (${currencySymbol})" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Inventory Distribution */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                                Inventory Distribution
                            </Typography>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={chartData.inventory}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name.split('-')[0]} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {chartData.inventory.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={1.5}>
                {/* Recent Activity */}
                <Grid size={{ xs: 12, md: 12 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Recent Activity
                            </Typography>
                            <List dense>
                                {recentActivity.map((activity, index) => (
                                    <React.Fragment key={index}>
                                        <ListItem sx={{ px: 0 }}>
                                            <ListItemIcon sx={{ minWidth: 40 }}>{activity.icon}</ListItemIcon>
                                            <ListItemText
                                                primary={activity.text}
                                                secondary={activity.time}
                                                primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                                secondaryTypographyProps={{ variant: 'caption' }}
                                            />
                                        </ListItem>
                                        {index < recentActivity.length - 1 && <Divider />}
                                    </React.Fragment>
                                ))}
                            </List>
                        </CardContent>
                    </Card>
                </Grid>

                {/* System Status */}
                <Grid size={{ xs: 12 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                                System Status
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            Production Status
                                        </Typography>
                                        <Chip
                                            label={capitalizeFirst(systemHealth.productionStatus)}
                                            color={getStatusColor(systemHealth.productionStatus)}
                                            size="small"
                                        />
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            Inventory Status
                                        </Typography>
                                        <Chip
                                            label={capitalizeFirst(systemHealth.inventoryStatus)}
                                            color={getStatusColor(systemHealth.inventoryStatus)}
                                            size="small"
                                        />
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            Sales Status
                                        </Typography>
                                        <Chip
                                            label={capitalizeFirst(systemHealth.salesStatus)}
                                            color={getStatusColor(systemHealth.salesStatus)}
                                            size="small"
                                        />
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            System Health
                                        </Typography>
                                        <Chip
                                            label={capitalizeFirst(systemHealth.overallHealth)}
                                            color={getStatusColor(systemHealth.overallHealth)}
                                            size="small"
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </>
    );
};

export default AdminDashboard;
