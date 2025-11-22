import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Container,
  Divider,
  Alert,
} from '@mui/material';
import { Assessment, TrendingUp, Inventory, AttachMoney, QueryStats, Loop } from '@mui/icons-material';
import { reportsAPI } from '../services/apiClient';
import { exportToPDF, exportToExcel } from '../utils/exportUtils';
import { PageHeader, StatCard, ActionButton, ExportMenu, EnhancedTable, LoadingState, EmptyState } from '../components/common';

const REPORT_OPTIONS = [
  { value: 'summary', label: 'Summary Overview' },
  { value: 'daily-production', label: 'Daily Production' },
  { value: 'profit-loss', label: 'Profit & Loss' },
  { value: 'customer-outstanding', label: 'Customer Outstanding' },
  { value: 'stock-movement', label: 'Stock Movement' },
  { value: 'mill-economics', label: 'Mill Economics & Payroll' },
];

const Reports = () => {
  const [reportType, setReportType] = useState('summary');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastRunAt, setLastRunAt] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const requiresDateRange = ['profit-loss', 'stock-movement', 'mill-economics'].includes(reportType);

  const formatCurrency = (value, options = {}) =>
    `₹${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2, ...options })}`;
  const formatNumber = (value, options = {}) =>
    Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2, ...options });

  const economicsData = reportType === 'mill-economics' ? reportData?.economics : null;
  const salaryWorkflowData = reportType === 'mill-economics' ? reportData?.salaryWorkflow : null;

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType]);

  const fetchReport = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
        setError('');
      } else {
        setRefreshing(true);
      }
      let response;
      switch (reportType) {
        case 'summary':
          response = await reportsAPI.getSummary();
          break;
        case 'daily-production':
          response = await reportsAPI.getDailyProduction({ date: dateRange.startDate });
          break;
        case 'profit-loss':
          response = await reportsAPI.getProfitLoss(dateRange);
          break;
        case 'customer-outstanding':
          response = await reportsAPI.getCustomerOutstanding();
          break;
        case 'stock-movement':
          response = await reportsAPI.getStockMovement(dateRange);
          break;
        case 'mill-economics':
          response = await reportsAPI.getMillEconomics(dateRange);
          break;
        default:
          response = await reportsAPI.getSummary();
      }
      setReportData(response.data);
      setLastRunAt(new Date());
    } catch (err) {
      console.error('Error fetching report:', err);
      setError('Unable to load this report. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleExportPDF = () => reportData && exportToPDF(reportData, reportType, dateRange);
  const handleExportExcel = () => reportData && exportToExcel(reportData, reportType, dateRange);

  const pageMeta = [
    { label: 'Report type', value: REPORT_OPTIONS.find((r) => r.value === reportType)?.label || reportType },
    { label: 'Last run', value: lastRunAt ? lastRunAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending' },
  ];

  const summaryCards = reportData?.summary
    ? [
      {
        key: 'production',
        title: 'Today Production',
        value: formatNumber(reportData.summary.todayProduction),
        icon: <Assessment />,
      },
      {
        key: 'sales',
        title: 'Today Sales',
        value: formatNumber(reportData.summary.todaySales),
        icon: <TrendingUp />,
        color: 'success',
      },
      {
        key: 'inventory',
        title: 'Total Inventory',
        value: formatNumber(reportData.summary.totalInventory),
        subtitle: 'Kg across bins',
        icon: <Inventory />,
        color: 'warning',
      },
      {
        key: 'expenses',
        title: 'Monthly Expenses',
        value: formatCurrency(reportData.summary.monthlyExpenses),
        icon: <AttachMoney />,
        color: 'error',
      },
    ]
    : [];

  const customerColumns = useMemo(
    () => [
      { field: 'name', label: 'Customer' },
      { field: 'phone', label: 'Phone' },
      {
        field: 'creditLimit',
        label: 'Credit Limit',
        align: 'right',
        render: (value) => formatCurrency(value),
      },
      {
        field: 'outstandingAmount',
        label: 'Outstanding',
        align: 'right',
        render: (value) => formatCurrency(value),
      },
    ],
    []
  );

  const stockColumns = useMemo(
    () => [
      { field: 'date', label: 'Date' },
      { field: 'type', label: 'Type' },
      { field: 'product', label: 'Product' },
      { field: 'quantity', label: 'Quantity (kg)', align: 'right' },
      { field: 'reference', label: 'Reference', align: 'right' },
    ],
    []
  );

  if (loading && !reportData) {
    return <LoadingState message="Loading reports..." fullScreen />;
  }

  return (
    <>
      <PageHeader
        title="Reports Center"
        subtitle="Generate production, sales, finance, and payroll insights"
        icon={QueryStats}
        meta={pageMeta}
        actions={[
          <ActionButton
            key="refresh"
            label={refreshing ? 'Refreshing...' : 'Refresh'}
            icon={<Loop />}
            loading={refreshing}
            variant="outlined"
            onClick={() => fetchReport({ silent: true })}
          />,
          <ExportMenu key="export" onExportPDF={handleExportPDF} onExportExcel={handleExportExcel} disabled={!reportData} />,
        ]}
      />

      <Paper sx={{ p: 3, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Report Type</InputLabel>
              <Select value={reportType} label="Report Type" onChange={(e) => setReportType(e.target.value)}>
                {REPORT_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          {requiresDateRange && (
            <>
              <Grid item xs={12} md={3}>
                <TextField
                  type="date"
                  label="Start Date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  type="date"
                  label="End Date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </>
          )}
          <Grid item xs={12} md={2}>
            <ActionButton label="Generate" fullWidth onClick={() => fetchReport()} />
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {reportType === 'summary' && reportData?.summary && (
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          {summaryCards.map((card) => (
            <Grid item xs={12} sm={6} md={3} key={card.key}>
              <StatCard {...card} />
            </Grid>
          ))}
        </Grid>
      )}

      {reportType === 'profit-loss' && reportData?.report && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Profit & Loss
            </Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} md={4}>
                <StatCard title="Total Revenue" value={formatCurrency(reportData.report.totalRevenue)} subtitle="This range" />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard title="Total Expenses" value={formatCurrency(reportData.report.totalExpenses)} color="warning" />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title="Net Profit"
                  value={formatCurrency(reportData.report.profit)}
                  subtitle={`Margin ${reportData.report.profitMargin || 0}%`}
                  color="success"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {reportType === 'customer-outstanding' && reportData?.report && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Customer Outstanding
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Total Outstanding: {formatCurrency(reportData.report.totalOutstanding)}
            </Typography>
            <EnhancedTable columns={customerColumns} data={reportData.report.customers || []} />
          </CardContent>
        </Card>
      )}

      {reportType === 'stock-movement' && reportData?.movements && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Stock Movement
            </Typography>
            <EnhancedTable
              columns={stockColumns}
              data={reportData.movements.map((row) => ({
                ...row,
                date: new Date(row.date).toLocaleDateString(),
                quantity: formatNumber(row.quantity),
              }))}
            />
          </CardContent>
        </Card>
      )}

      {reportType === 'daily-production' && reportData?.batches && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Daily Production
            </Typography>
            <EnhancedTable
              columns={[
                { field: 'batchNumber', label: 'Batch' },
                { field: 'paddyType', label: 'Paddy Type' },
                { field: 'inputKg', label: 'Input (kg)', align: 'right' },
                { field: 'outputKg', label: 'Output (kg)', align: 'right' },
                { field: 'efficiency', label: 'Efficiency (%)', align: 'right' },
              ]}
              data={reportData.batches.map((batch) => ({
                ...batch,
                inputKg: formatNumber(batch.inputKg),
                outputKg: formatNumber(batch.outputKg),
                efficiency: formatNumber(batch.efficiency),
              }))}
            />
          </CardContent>
        </Card>
      )}

      {reportType === 'mill-economics' && !economicsData && <EmptyState title="No data" message="Generate the report for the selected period." />}

      {reportType === 'mill-economics' && economicsData && (
        <Box>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={3}>
              <StatCard
                title="Recovery Rate"
                value={`${formatNumber((economicsData.conversion?.effectiveRecoveryRate || 0) * 100, { maximumFractionDigits: 1 })}%`}
                subtitle={`Target rice: ${formatNumber(economicsData.conversion?.targetRiceKg || 0)} kg`}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <StatCard
                title="COGS / Kg"
                value={formatCurrency(economicsData.cogs?.cogsPerKg)}
                subtitle={`Paddy cost: ${formatCurrency(economicsData.cogs?.totalPaddyCost)}`}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <StatCard
                title="Revenue"
                value={formatCurrency(economicsData.revenue?.totalRevenue)}
                subtitle={`Per kg ${formatCurrency(economicsData.revenue?.revenuePerKg)}`}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <StatCard
                title="Net Profit"
                value={formatCurrency(economicsData.netProfit?.finalNetProfit)}
                subtitle={`Before owner: ${formatCurrency(economicsData.netProfit?.netProfitBeforeOwner)}`}
              />
            </Grid>
          </Grid>

          <Grid container spacing={1.5} sx={{ mt: 1 }}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Labour & Salaries
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2">Labourers: {economicsData.labourAndSalaries?.labourersCount || 0}</Typography>
                  <Typography variant="body2">Work Days: {economicsData.labourAndSalaries?.labourWorkDays || 0}</Typography>
                  <Typography variant="body2">Labour Cost: {formatCurrency(economicsData.labourAndSalaries?.labourCost)}</Typography>
                  <Typography variant="body2">Driver Salary: {formatCurrency(economicsData.labourAndSalaries?.driverSalary)}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    OPEX & Working Capital
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2">Total OPEX: {formatCurrency(economicsData.opex?.totalOpex)}</Typography>
                  <Typography variant="body2">Payroll: {formatCurrency(economicsData.opex?.payrollNetTotal)}</Typography>
                  <Typography variant="body2">Working Capital: {formatCurrency(economicsData.workingCapital?.workingCapital)}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Price & Break-even
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2">Recommended Price: {formatCurrency(economicsData.priceSetting?.recommendedPricePerKg)}</Typography>
                  <Typography variant="body2">COGS per Kg: {formatCurrency(economicsData.priceSetting?.cogsPerKg)}</Typography>
                  <Typography variant="body2">Break-even: {formatNumber(economicsData.breakEven?.breakEvenKg || 0, { maximumFractionDigits: 0 })} kg</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={1.5} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Paddy Purchase Breakdown
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Type</TableCell>
                          <TableCell>Qty (kg)</TableCell>
                          <TableCell align="right">Avg Price</TableCell>
                          <TableCell align="right">Cost</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {economicsData.cogs?.purchaseBreakdown?.map((row) => (
                          <TableRow key={row.type}>
                            <TableCell>{row.type}</TableCell>
                            <TableCell>{formatNumber(row.qtyKg)}</TableCell>
                            <TableCell align="right">{formatCurrency(row.avgPricePerKg)}</TableCell>
                            <TableCell align="right">{formatCurrency(row.totalCost)}</TableCell>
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
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Sales Breakdown
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Type</TableCell>
                          <TableCell>Qty (kg)</TableCell>
                          <TableCell align="right">Avg Price</TableCell>
                          <TableCell align="right">Revenue</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {economicsData.revenue?.breakdown?.map((row) => (
                          <TableRow key={row.type}>
                            <TableCell>{row.type}</TableCell>
                            <TableCell>{formatNumber(row.qtyKg)}</TableCell>
                            <TableCell align="right">{formatCurrency(row.avgPricePerKg)}</TableCell>
                            <TableCell align="right">{formatCurrency(row.revenue)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {salaryWorkflowData && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Salary Workflow & Access Control
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2">Attendance</Typography>
                    <Typography variant="body2">
                      Types: {salaryWorkflowData.attendance?.types?.join(', ') || '—'}
                    </Typography>
                    <Typography variant="body2">
                      Modules: {salaryWorkflowData.attendance?.modules?.join(' / ') || '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2">Calculations</Typography>
                    {salaryWorkflowData.calculations
                      ? Object.values(salaryWorkflowData.calculations).map((line) => (
                        <Typography key={line} variant="body2">
                          {line}
                        </Typography>
                      ))
                      : '—'}
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2">Approval Flow</Typography>
                    <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                      {salaryWorkflowData.approvalFlow?.map((step) => (
                        <li key={step} style={{ fontSize: '0.9rem' }}>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mt: 2 }}>
                      Role Access
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Role</TableCell>
                            <TableCell>Access</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {salaryWorkflowData.accessControl?.map((row) => (
                            <TableRow key={row.role}>
                              <TableCell>{row.role}</TableCell>
                              <TableCell>{row.access}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {!loading && !reportData && <EmptyState title="Select a report" message="Choose a report type and date range to generate data." />}
    </>
  );
};

export default Reports;
