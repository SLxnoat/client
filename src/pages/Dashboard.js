import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Stack,
  Divider,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  TrendingUp,
  ShoppingCart,
  Inventory2,
  Paid,
  Factory,
  Warning,
  Assessment,
  CloudDone,
  Refresh as RefreshIcon,
  LocalShipping,
} from '@mui/icons-material';
import { dashboardAPI } from '../services/apiClient';
import { PageHeader, LoadingState, EmptyState, ActionButton, StatCard, ExportMenu } from '../components/common';
import { exportDashboardSummaryToExcel, exportDashboardSummaryToPDF } from '../utils/exportUtils';

const formatCurrency = (value = 0) => `₹${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
const formatNumber = (value = 0, suffix = '') => `${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}${suffix}`;
const toTitle = (value = '') =>
  value
    .toString()
    .split(/[_\s-]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const statusColors = {
  completed: 'success',
  confirmed: 'success',
  shipped: 'info',
  invoiced: 'info',
  in_progress: 'warning',
  draft: 'default',
  pending: 'warning',
  cancelled: 'error',
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [overview, setOverview] = useState(null);
  const [inventoryStatus, setInventoryStatus] = useState(null);
  const [productionStats, setProductionStats] = useState(null);
  const [salesStats, setSalesStats] = useState(null);
  const [financialSummary, setFinancialSummary] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboardData = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError(null);
        } else {
          setRefreshing(true);
        }

        const [overviewRes, inventoryRes, productionRes, salesRes, financialRes] = await Promise.all([
          dashboardAPI.getOverview(),
          dashboardAPI.getInventoryStatus(),
          dashboardAPI.getProductionStats(),
          dashboardAPI.getSalesStats(),
          dashboardAPI.getFinancialSummary(),
        ]);

        setOverview(overviewRes.data?.overview || null);
        setInventoryStatus(inventoryRes.data?.inventory || null);
        setProductionStats(productionRes.data?.production || null);
        setSalesStats(salesRes.data?.sales || null);
        setFinancialSummary(financialRes.data?.financial || null);
        setLastUpdated(new Date());
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err.response?.data?.error || 'Failed to load dashboard insights');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => fetchDashboardData({ silent: true }), 60000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const hasData = Boolean(overview);

  const statCards = useMemo(
    () => [
      {
        key: 'revenue',
        title: 'Monthly Revenue',
        value: formatCurrency(overview?.totalRevenue),
        subtitle: 'Paid invoices (MTD)',
        trendLabel: 'Active orders',
        trendValue: formatNumber(overview?.activeOrders || 0),
        icon: <Paid fontSize="large" />,
      },
      {
        key: 'orders',
        title: 'Active Orders',
        value: formatNumber(overview?.activeOrders || 0),
        subtitle: 'Draft, confirmed, invoiced',
        icon: <ShoppingCart fontSize="large" />,
      },
      {
        key: 'inventory',
        title: 'Inventory Value',
        value: formatCurrency(overview?.inventoryValue),
        subtitle: `${formatNumber(overview?.inventoryWeight || 0, ' kg')} on hand`,
        icon: <Inventory2 fontSize="large" />,
      },
      {
        key: 'expenses',
        title: 'Monthly Expenses',
        value: formatCurrency(overview?.totalExpenses),
        subtitle: 'Paid expenses (MTD)',
        trendLabel: 'Net position',
        trendValue: formatCurrency((overview?.totalRevenue || 0) - (overview?.totalExpenses || 0)),
        trendDirection: (overview?.totalRevenue || 0) - (overview?.totalExpenses || 0) >= 0 ? 'up' : 'down',
        icon: <TrendingUp fontSize="large" />,
        color: 'secondary',
      },
    ],
    [overview]
  );

  const productionTotals = useMemo(() => {
    const batches = productionStats?.batchesByMonth || [];
    return {
      batches: batches.reduce((sum, item) => sum + (item.count || 0), 0),
      input: batches.reduce((sum, item) => sum + (item.totalInput || 0), 0),
      output: batches.reduce((sum, item) => sum + (item.totalOutput || 0), 0),
    };
  }, [productionStats]);

  const salesTotals = useMemo(() => {
    const sales = salesStats?.salesByMonth || [];
    return {
      orders: sales.reduce((sum, item) => sum + (item.count || 0), 0),
      amount: sales.reduce((sum, item) => sum + (item.totalAmount || 0), 0),
    };
  }, [salesStats]);

  const expenseTopCategories = useMemo(() => (financialSummary?.expensesByCategory || []).slice(0, 4), [financialSummary]);

  const lowStockAlerts = useMemo(() => inventoryStatus?.lowStockAlerts?.slice(0, 5) || [], [inventoryStatus]);

  const rawMaterials = useMemo(() => inventoryStatus?.rawMaterials || [], [inventoryStatus]);
  const totalRawQty = rawMaterials.reduce((sum, item) => sum + (item.totalQuantity || 0), 0);

  const finishedGoodsTop = useMemo(() => inventoryStatus?.finishedGoods?.slice(0, 4) || [], [inventoryStatus]);

  const pageMeta = [
    {
      label: 'Last Sync',
      value: lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending',
      icon: <CloudDone fontSize="small" />,
      tooltip: 'Latest backend refresh',
      color: lastUpdated ? 'success' : 'default',
    },
    {
      label: 'Auto Refresh',
      value: '60 sec',
      icon: <RefreshIcon fontSize="small" />,
      tooltip: 'Live polling interval',
    },
  ];

  const handleExportPDF = () =>
    exportDashboardSummaryToPDF({
      overview,
      inventory: inventoryStatus,
      production: productionStats,
      sales: salesStats,
      financial: financialSummary,
      generatedAt: lastUpdated,
    });

  const handleExportExcel = () =>
    exportDashboardSummaryToExcel({
      overview,
      inventory: inventoryStatus,
      production: productionStats,
      sales: salesStats,
      financial: financialSummary,
      generatedAt: lastUpdated,
    });

  if (loading && !hasData) {
    return <LoadingState message="Loading dashboard insights..." fullScreen />;
  }

  if (error && !loading && !hasData) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        message={error}
        action={{ label: 'Retry', onClick: () => fetchDashboardData() }}
      />
    );
  }

  return (
    <Box>
      <PageHeader
        title="Operations Overview"
        subtitle="Live pulse of sales, production, payroll, and cost centers"
        icon={Assessment}
        meta={pageMeta}
        actions={[
          <ActionButton
            key="refresh"
            label={refreshing ? 'Refreshing...' : 'Refresh Data'}
            icon={<RefreshIcon />}
            loading={refreshing}
            variant="contained"
            color="primary"
            onClick={() => fetchDashboardData({ silent: true })}
          />,
          <ExportMenu key="export" onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} disabled={!hasData} />,
        ]}
      />

      <Grid container spacing={3}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.key}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Factory color="primary" />
                  <Typography variant="h6">Production Outlook</Typography>
                </Stack>
                <Chip label={`${productionTotals.batches} batches`} color="primary" variant="outlined" />
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2" color="text.secondary">
                    Input Processed
                  </Typography>
                  <Typography variant="h5">{formatNumber(productionTotals.input, ' kg')}</Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2" color="text.secondary">
                    Output Produced
                  </Typography>
                  <Typography variant="h5">{formatNumber(productionTotals.output, ' kg')}</Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2" color="text.secondary">
                    Average Yield
                  </Typography>
                  <Typography variant="h5">
                    {productionTotals.input ? ((productionTotals.output / productionTotals.input) * 100).toFixed(1) : 0}%
                  </Typography>
                </Grid>
              </Grid>
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 3 }}>
                {(productionStats?.statusDistribution || []).map((status) => (
                  <Chip
                    key={status._id}
                    label={`${toTitle(status._id)} • ${status.count}`}
                    color={statusColors[status._id] || 'default'}
                    variant="outlined"
                  />
                ))}
                {!(productionStats?.statusDistribution?.length > 0) && (
                  <Typography variant="body2" color="text.secondary">
                    No recent production batches
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <ShoppingCart color="secondary" />
                  <Typography variant="h6">Sales Pipeline</Typography>
                </Stack>
                <Chip label={`${salesTotals.orders} orders`} color="secondary" variant="outlined" />
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Pipeline Value
              </Typography>
              <Typography variant="h5" sx={{ mb: 2 }}>
                {formatCurrency(salesTotals.amount)}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {(salesStats?.statusDistribution || []).map((status) => (
                  <Chip
                    key={status._id}
                    size="small"
                    label={`${toTitle(status._id)} (${status.count})`}
                    color={statusColors[status._id] || 'default'}
                    variant="outlined"
                  />
                ))}
                {!(salesStats?.statusDistribution?.length > 0) && (
                  <Typography variant="body2" color="text.secondary">
                    No sales data captured
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <Inventory2 color="primary" />
                <Typography variant="h6">Finished Goods Snapshot</Typography>
              </Stack>
              {finishedGoodsTop.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No finished goods are currently in stock.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {finishedGoodsTop.map((item, index) => (
                    <ListItem key={`${item._id?.paddyType}-${item._id?.riceGrade}-${index}`} disableGutters divider={index < finishedGoodsTop.length - 1}>
                      <ListItemText
                        primary={`${item._id?.paddyType || 'Unknown'} • ${item._id?.riceGrade || 'Unknown'}`}
                        secondary={`${formatNumber(item.totalWeight?.toFixed ? Number(item.totalWeight.toFixed(0)) : item.totalWeight, ' kg')} across ${
                          item.count || 0
                        } lots`}
                      />
                      <Chip size="small" color="primary" label={`${formatNumber(item.totalWeight || 0, ' kg')}`} />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <LocalShipping color="warning" />
                <Typography variant="h6">Raw Material Holdings</Typography>
              </Stack>
              {rawMaterials.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No raw material data available.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {rawMaterials.map((item) => {
                    const percentage = totalRawQty ? Math.round(((item.totalQuantity || 0) / totalRawQty) * 100) : 0;
                    return (
                      <Box key={item._id}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {toTitle(item._id)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatNumber(item.totalQuantity || 0, ' kg')}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={percentage}
                          sx={{ mt: 1, borderRadius: 2, height: 8, bgcolor: 'grey.100' }}
                        />
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <Warning color="error" />
                <Typography variant="h6">Low Stock Alerts</Typography>
              </Stack>
              {lowStockAlerts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No active low stock alerts.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {lowStockAlerts.map((alert, index) => (
                    <ListItem
                      key={`${alert._id?.paddyType}-${alert._id?.grade || alert._id?.riceGrade}-${index}`}
                      divider={index < lowStockAlerts.length - 1}
                      alignItems="flex-start"
                      disableGutters
                    >
                      <Avatar sx={{ bgcolor: 'error.light', color: 'error.dark', width: 36, height: 36, mr: 2 }}>
                        {(alert._id?.paddyType || 'L').charAt(0)}
                      </Avatar>
                      <ListItemText
                        primary={`${alert._id?.paddyType || 'Unknown'} • ${alert._id?.grade || alert._id?.riceGrade || ''}`}
                        secondary={
                          <Typography variant="body2" color="text.secondary">
                            {formatNumber(alert.totalWeight || 0, ' kg')} remaining
                          </Typography>
                        }
                      />
                      <Chip label="Reorder" color="error" size="small" />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <Paid color="success" />
                <Typography variant="h6">Expense Breakdown</Typography>
              </Stack>
              {expenseTopCategories.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No expenses recorded in the selected period.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {expenseTopCategories.map((cat) => (
                    <Box key={cat._id} sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2">{toTitle(cat._id)}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {cat.count} entries
                        </Typography>
                      </Box>
                      <Tooltip title="Total spent">
                        <Chip label={formatCurrency(cat.totalAmount)} color="success" variant="outlined" />
                      </Tooltip>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
