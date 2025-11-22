import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Tabs,
  Tab,
  Chip,
  Stack,
  Container,
  Alert,
} from '@mui/material';
import { Add as AddIcon, AccessTime, ReceiptLong, People, MonetizationOn, Loop } from '@mui/icons-material';
import { payrollAPI, usersAPI } from '../services/apiClient';
import { PageHeader, StatCard, EnhancedTable, LoadingState, EmptyState, ActionButton, ExportMenu } from '../components/common';
import { exportPayrollToExcel, exportPayrollToPDF } from '../utils/exportUtils';

const Payroll = () => {
  const [tabValue, setTabValue] = useState(0);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [openAttendanceDialog, setOpenAttendanceDialog] = useState(false);
  const [openPayslipDialog, setOpenPayslipDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [attendanceForm, setAttendanceForm] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    checkInTime: '',
    checkOutTime: '',
    notes: '',
  });

  const [payslipForm, setPayslipForm] = useState({
    employeeId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basicSalary: '',
    overtimePay: '',
    allowances: '',
    bonuses: '',
    incomeTax: '',
    deductions: '',
    advances: '',
  });

  const loadPayrollData = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError('');
        } else {
          setRefreshing(true);
        }

        const [usersRes, attendanceRes, payslipsRes] = await Promise.all([
          usersAPI.getUsers(),
          payrollAPI.getAttendance(),
          payrollAPI.getPayslips(),
        ]);

        const employeeUsers = usersRes.data.users.filter((u) =>
          ['operator', 'labour', 'warehouse_manager', 'driver', 'accountant'].includes(u.role)
        );
        setEmployees(employeeUsers);
        setAttendance(attendanceRes.data.attendance || []);
        setPayslips(payslipsRes.data.payslips || []);
      } catch (err) {
        console.error('Payroll load error:', err);
        setError('Unable to load payroll data. Please try again.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadPayrollData();
  }, [loadPayrollData]);

  const handleMarkAttendance = async () => {
    try {
      await payrollAPI.markAttendance(attendanceForm);
      setOpenAttendanceDialog(false);
      setAttendanceForm((prev) => ({ ...prev, employeeId: '', notes: '' }));
      loadPayrollData({ silent: true });
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Failed to mark attendance: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleGeneratePayslip = async () => {
    try {
      await payrollAPI.generatePayslip(payslipForm);
      setOpenPayslipDialog(false);
      loadPayrollData({ silent: true });
      setPayslipForm({
        employeeId: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        basicSalary: '',
        overtimePay: '',
        allowances: '',
        bonuses: '',
        incomeTax: '',
        deductions: '',
        advances: '',
      });
    } catch (error) {
      console.error('Error generating payslip:', error);
      alert('Failed to generate payslip: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await payrollAPI.markPayslipPaid(id, { paymentMethod: 'bank_transfer' });
      loadPayrollData({ silent: true });
    } catch (error) {
      console.error('Error marking payslip as paid:', error);
    }
  };

  const handleExportPDF = () => {
    const dataToExport = tabValue === 0 ? attendance : payslips;
    const filename = tabValue === 0 ? 'attendance' : 'payslips';
    exportPayrollToPDF(dataToExport, filename);
  };

  const handleExportExcel = () => {
    const dataToExport = tabValue === 0 ? attendance : payslips;
    const filename = tabValue === 0 ? 'attendance' : 'payslips';
    exportPayrollToExcel(dataToExport, filename);
  };

  const attendanceColumns = useMemo(
    () => [
      {
        field: 'date',
        label: 'Date',
        render: (value) => new Date(value).toLocaleDateString(),
      },
      {
        field: 'employeeId',
        label: 'Employee',
        render: (_, row) => row.employeeId?.name || 'N/A',
      },
      {
        field: 'status',
        label: 'Status',
        render: (value) => <Chip label={value} color={value === 'present' ? 'success' : 'default'} size="small" />,
      },
      {
        field: 'hoursWorked',
        label: 'Hours Worked',
        align: 'right',
        render: (value) => `${value || 0} hrs`,
      },
      { field: 'notes', label: 'Notes' },
    ],
    []
  );

  const payslipColumns = useMemo(
    () => [
      {
        field: 'employeeId',
        label: 'Employee',
        render: (_, row) => row.employeeId?.name || 'N/A',
      },
      {
        field: 'period',
        label: 'Period',
        render: (_, row) => `${row.month}/${row.year}`,
      },
      {
        field: 'basicSalary',
        label: 'Basic Salary',
        align: 'right',
        render: (value) => `₹${Number(value || 0).toLocaleString()}`,
      },
      {
        field: 'totalEarnings',
        label: 'Total Earnings',
        align: 'right',
        render: (value) => `₹${Number(value || 0).toLocaleString()}`,
      },
      {
        field: 'totalDeductions',
        label: 'Deductions',
        align: 'right',
        render: (value) => `₹${Number(value || 0).toLocaleString()}`,
      },
      {
        field: 'netSalary',
        label: 'Net Salary',
        align: 'right',
        render: (value) => <strong>₹{Number(value || 0).toLocaleString()}</strong>,
      },
      {
        field: 'paymentStatus',
        label: 'Status',
        render: (value) => <Chip label={value} color={value === 'paid' ? 'success' : 'warning'} size="small" />,
      },
      {
        field: 'actions',
        label: 'Actions',
        align: 'right',
        render: (_, row) =>
          row.paymentStatus === 'paid' ? null : (
            <ActionButton label="Mark Paid" size="small" variant="outlined" onClick={() => handleMarkPaid(row._id)} />
          ),
      },
    ],
    [handleMarkPaid]
  );

  const stats = useMemo(() => {
    const present = attendance.filter((record) => record.status === 'present').length;
    const periodPayslips = payslips.filter((p) => p.month === new Date().getMonth() + 1 && p.year === new Date().getFullYear());
    const unpaid = payslips.filter((p) => p.paymentStatus !== 'paid');
    const payrollTotal = periodPayslips.reduce((sum, slip) => sum + (slip.netSalary || 0), 0);

    return {
      attendanceCount: attendance.length,
      presentRate: attendance.length ? Math.round((present / attendance.length) * 100) : 0,
      pendingPayslips: unpaid.length,
      payrollTotal,
    };
  }, [attendance, payslips]);

  const headerMeta = [
    { label: 'Attendance entries', value: stats.attendanceCount },
    { label: 'Present rate', value: `${stats.presentRate}%`, color: 'success' },
    { label: 'Pending payouts', value: stats.pendingPayslips || '0', color: stats.pendingPayslips ? 'warning' : 'default' },
  ];

  if (loading) {
    return <LoadingState message="Loading payroll data..." fullScreen />;
  }

  return (
    <>
      <PageHeader
        title="Payroll Management"
        subtitle="Track attendance, calculate payslips, and close salary cycles"
        icon={People}
        meta={headerMeta}
        actions={[
          <ActionButton
            key="refresh"
            label={refreshing ? 'Refreshing...' : 'Refresh'}
            icon={<Loop />}
            loading={refreshing}
            variant="outlined"
            onClick={() => loadPayrollData({ silent: true })}
          />,
          <ExportMenu
            key="export"
            onExportPDF={handleExportPDF}
            onExportExcel={handleExportExcel}
            disabled={tabValue === 0 ? !attendance.length : !payslips.length}
          />,
          <ActionButton key="mark" label="Mark Attendance" icon={<AccessTime />} onClick={() => setOpenAttendanceDialog(true)} />,
          <ActionButton key="payslip" label="Generate Payslip" icon={<ReceiptLong />} color="secondary" onClick={() => setOpenPayslipDialog(true)} />,
        ]}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 1.5 }}>
        <Grid size={{ xs: 12, md: 3 }}>
          <StatCard title="Attendance Entries" value={stats.attendanceCount} subtitle="Current cycle" icon={<AccessTime />} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <StatCard title="Present Rate" value={`${stats.presentRate}%`} icon={<People />} color="success" />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <StatCard title="Pending Payslips" value={stats.pendingPayslips} subtitle="Awaiting payment" icon={<ReceiptLong />} color="warning" />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <StatCard title="Payroll Total" value={`₹${stats.payrollTotal.toLocaleString()}`} subtitle="This month" icon={<MonetizationOn />} color="secondary" />
        </Grid>
      </Grid>

      <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="Attendance" />
        <Tab label="Payslips" />
      </Tabs>

      {tabValue === 0 && (
        <Card>
          <CardContent>
            {attendance.length === 0 ? (
              <EmptyState title="No attendance records" message="Mark attendance to see it here." />
            ) : (
              <EnhancedTable columns={attendanceColumns} data={attendance} />
            )}
          </CardContent>
        </Card>
      )}

      {tabValue === 1 && (
        <Card>
          <CardContent>
            {payslips.length === 0 ? (
              <EmptyState
                title="No payslips generated"
                message="Generate payslips to see payroll history."
                action={{ label: 'Generate Payslip', onClick: () => setOpenPayslipDialog(true) }}
              />
            ) : (
              <EnhancedTable columns={payslipColumns} data={payslips} />
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={openAttendanceDialog} onClose={() => setOpenAttendanceDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Mark Attendance</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label="Employee"
                value={attendanceForm.employeeId}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, employeeId: e.target.value })}
              >
                {employees.map((emp) => (
                  <MenuItem key={emp._id} value={emp._id}>
                    {emp.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="Date"
                value={attendanceForm.date}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label="Status"
                value={attendanceForm.status}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
              >
                {['present', 'absent', 'leave', 'half_day', 'holiday'].map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Check-in Time"
                value={attendanceForm.checkInTime}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, checkInTime: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Check-out Time"
                value={attendanceForm.checkOutTime}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, checkOutTime: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Notes"
                value={attendanceForm.notes}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <ActionButton variant="text" label="Cancel" onClick={() => setOpenAttendanceDialog(false)} />
          <ActionButton label="Save Attendance" onClick={handleMarkAttendance} disabled={!attendanceForm.employeeId} />
        </DialogActions>
      </Dialog>

      <Dialog open={openPayslipDialog} onClose={() => setOpenPayslipDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Generate Payslip</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label="Employee"
                value={payslipForm.employeeId}
                onChange={(e) => setPayslipForm({ ...payslipForm, employeeId: e.target.value })}
              >
                {employees.map((emp) => (
                  <MenuItem key={emp._id} value={emp._id}>
                    {emp.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Month"
                value={payslipForm.month}
                onChange={(e) => setPayslipForm({ ...payslipForm, month: e.target.value })}
                InputProps={{ inputProps: { min: 1, max: 12 } }}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Year"
                value={payslipForm.year}
                onChange={(e) => setPayslipForm({ ...payslipForm, year: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Basic Salary"
                value={payslipForm.basicSalary}
                onChange={(e) => setPayslipForm({ ...payslipForm, basicSalary: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Overtime Pay"
                value={payslipForm.overtimePay}
                onChange={(e) => setPayslipForm({ ...payslipForm, overtimePay: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Allowances"
                value={payslipForm.allowances}
                onChange={(e) => setPayslipForm({ ...payslipForm, allowances: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Bonuses"
                value={payslipForm.bonuses}
                onChange={(e) => setPayslipForm({ ...payslipForm, bonuses: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Income Tax"
                value={payslipForm.incomeTax}
                onChange={(e) => setPayslipForm({ ...payslipForm, incomeTax: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Other Deductions"
                value={payslipForm.deductions}
                onChange={(e) => setPayslipForm({ ...payslipForm, deductions: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                type="number"
                label="Advances"
                value={payslipForm.advances}
                onChange={(e) => setPayslipForm({ ...payslipForm, advances: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <ActionButton variant="text" label="Cancel" onClick={() => setOpenPayslipDialog(false)} />
          <ActionButton label="Generate Payslip" onClick={handleGeneratePayslip} disabled={!payslipForm.employeeId} />
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Payroll;
