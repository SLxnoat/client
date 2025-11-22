import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Divider,
  Alert,
  Snackbar,
  Tab,
  Tabs,
  Switch,
  FormControlLabel,
  Stack,
  Slider,
  InputAdornment,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Business,
  Receipt,
  AttachMoney,
  AccountBalance,
  Image as ImageIcon,
  Save as SaveIcon,
  Factory,
  Engineering,
  TrendingUp,
} from '@mui/icons-material';
import { TabContext, TabPanel } from '@mui/lab';
import { settingsAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, FormCard, LoadingState, ActionButton, StatCard } from '../components/common';
import PageWrapper from '../components/layout/PageWrapper';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
  const navigate = useNavigate();
  const { isAdmin, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('0');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState(null);

  // Settings state
  const [settings, setSettings] = useState({
    // Mill Information
    millName: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: '',
    },
    contact: {
      phone: '',
      mobile: '',
      email: '',
      website: '',
    },
    gst: {
      number: '',
      enabled: true,
    },
    logo: '',

    // Auto-numbering
    invoicePrefix: 'INV',
    invoiceNumberFormat: '4',
    batchPrefix: 'BATCH',
    batchNumberFormat: '4',
    poPrefix: 'PO',
    poNumberFormat: '4',
    salesOrderPrefix: 'SO',
    salesOrderNumberFormat: '4',

    // Invoice
    invoiceHeader: '',
    invoiceFooter: 'Thank you for your business!',

    // Currency
    currency: 'LKR',
    currencySymbol: 'Rs',

    // Bank Details
    bankDetails: {
      bankName: '',
      accountNumber: '',
      ifscCode: '',
      branch: '',
    },

    // Tax Settings
    taxSettings: {
      gstRate: 5,
      cgst: 2.5,
      sgst: 2.5,
    },

    // Milling Parameters
    millingRecoveryRate: 0.67,
    huskYieldRate: 0.20,
    branYieldRate: 0.08,
    brokenRiceRate: 0.05,

    // Pricing & Profit
    targetProfitMargin: 0.15,
    ownerSalaryPercentage: 0.25,

    // Labor Costs
    labourDailyRate: 500,
    numberOfLabourers: 5,
    workDaysPerMonth: 26,
    driverMonthlySalary: 15000,
    numberOfDrivers: 2,

    // Fixed Monthly Costs
    monthlyLoanPayment: 0,
    electricityCost: 0,
    waterCost: 0,
    cctvCost: 0,
    wifiCost: 0,
  });
  const [initialSettings, setInitialSettings] = useState(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchSettings();
  }, [isAuthenticated, navigate]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsAPI.getMillSettings();
      if (response.data?.settings) {
        setSettings(response.data.settings);
        setInitialSettings(response.data.settings);
        setLastSavedAt(response.data.settings.updatedAt || new Date().toISOString());
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      setErrorMessage('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setSettings((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setSettings((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSave = async () => {
    if (!isAdmin()) {
      setErrorMessage('Only administrators can update settings');
      return;
    }

    try {
      setSaving(true);
      setErrorMessage('');
      const response = await settingsAPI.updateMillSettings(settings);
      if (response.data?.success) {
        setSuccessMessage('Settings saved successfully!');
        const freshSettings = response.data.settings || settings;
        setSettings(freshSettings);
        setInitialSettings(freshSettings);
        setLastSavedAt(new Date().toISOString());
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setErrorMessage(error.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleReset = () => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  };

  const isDirty = useMemo(() => {
    if (!initialSettings) return false;
    return JSON.stringify(initialSettings) !== JSON.stringify(settings);
  }, [initialSettings, settings]);

  const sectionCompletion = useMemo(() => {
    const addressComplete = ['street', 'city', 'state', 'pincode', 'country'].every((key) => settings.address?.[key]);
    const contactComplete = ['phone', 'email'].every((key) => settings.contact?.[key]);
    const bankComplete = ['bankName', 'accountNumber', 'ifscCode'].every((key) => settings.bankDetails?.[key]);
    const numberingConfigured = ['invoicePrefix', 'batchPrefix', 'poPrefix', 'salesOrderPrefix'].every((key) => settings[key]);
    const millingConfigured = settings.millingRecoveryRate > 0;
    const costsConfigured = settings.labourDailyRate > 0;

    return {
      profile: settings.millName && addressComplete && contactComplete,
      banking: bankComplete,
      numbering: numberingConfigured,
      milling: millingConfigured,
      costs: costsConfigured,
    };
  }, [settings]);

  const statCards = useMemo(
    () => [
      {
        key: 'profile',
        title: 'Mill Profile',
        value: sectionCompletion.profile ? 'Complete' : 'Pending',
        subtitle: settings.millName || 'Awaiting mill name',
        icon: <Business />,
        color: sectionCompletion.profile ? 'success' : 'warning',
      },
      {
        key: 'milling',
        title: 'Milling Params',
        value: sectionCompletion.milling ? 'Configured' : 'Default',
        subtitle: `${(settings.millingRecoveryRate * 100).toFixed(0)}% Recovery Rate`,
        icon: <Factory />,
        color: sectionCompletion.milling ? 'success' : 'info',
      },
      {
        key: 'costs',
        title: 'Op. Costs',
        value: sectionCompletion.costs ? 'Tracked' : 'Pending',
        subtitle: 'Labor & Fixed Costs',
        icon: <Engineering />,
        color: sectionCompletion.costs ? 'success' : 'warning',
      },
      {
        key: 'banking',
        title: 'Bank Details',
        value: sectionCompletion.banking ? 'Ready' : 'Incomplete',
        subtitle: settings.bankDetails?.bankName || 'Add bank info',
        icon: <AccountBalance />,
        color: sectionCompletion.banking ? 'success' : 'warning',
      },
    ],
    [sectionCompletion, settings]
  );

  const pageMeta = [
    {
      label: 'Mode',
      value: isAdmin() ? 'Administrator' : 'Read-only',
      color: isAdmin() ? 'success' : 'default',
    },
    {
      label: 'Last Saved',
      value: lastSavedAt ? new Date(lastSavedAt).toLocaleString() : 'Pending',
    },
    {
      label: 'Status',
      value: isDirty ? 'Unsaved changes' : 'Up to date',
      color: isDirty ? 'warning' : 'default',
    },
  ];

  if (loading) {
    return (
      <PageWrapper sx={{ py: 4 }}>
        <LoadingState message="Loading settings..." fullScreen />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper sx={{ py: 0 }}>
      <PageHeader
        title="System Settings"
        subtitle="Configure mill details, invoice settings, and system preferences"
        icon={SettingsIcon}
        meta={pageMeta}
        actions={
          isAdmin()
            ? [
              <Button key="reset" variant="outlined" onClick={handleReset} disabled={saving || !isDirty}>
                Reset
              </Button>,
              <ActionButton
                key="save"
                label={saving ? 'Saving...' : 'Save Changes'}
                icon={<SaveIcon />}
                loading={saving}
                disabled={!isDirty}
                onClick={handleSave}
              />,
            ]
            : []
        }
      />

      {isDirty && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          You have unsaved changes. Remember to click “Save Changes” to keep them.
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 1 }}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.key}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={handleCloseSnackbar}>
          {errorMessage}
        </Alert>
      )}

      <Snackbar
        open={!!successMessage}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity="success" onClose={handleCloseSnackbar}>
          {successMessage}
        </Alert>
      </Snackbar>

      {!isAdmin() && (
        <Alert severity="info" sx={{ mb: 3 }}>
          You are viewing settings in read-only mode. Only administrators can modify settings.
        </Alert>
      )}

      <TabContext value={activeTab}>
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab icon={<Business />} iconPosition="start" label="Mill Info" value="0" />
            <Tab icon={<Factory />} iconPosition="start" label="Milling Params" value="1" />
            <Tab icon={<Engineering />} iconPosition="start" label="Labor & Costs" value="2" />
            <Tab icon={<TrendingUp />} iconPosition="start" label="Pricing & Tax" value="3" />
            <Tab icon={<Receipt />} iconPosition="start" label="Invoicing" value="4" />
            <Tab icon={<AccountBalance />} iconPosition="start" label="Banking" value="5" />
            <Tab icon={<ImageIcon />} iconPosition="start" label="Branding" value="6" />
          </Tabs>
        </Paper>

        {/* Tab 0: Mill Information */}
        <TabPanel value="0" sx={{ p: 0 }}>
          <FormCard title="Mill Information" subtitle="Basic mill details and contact information">
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Mill Name"
                  value={settings.millName}
                  onChange={(e) => handleChange('millName', e.target.value)}
                  disabled={!isAdmin()}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Address
                </Typography>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Street Address"
                  value={settings.address?.street || ''}
                  onChange={(e) => handleChange('address.street', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="City"
                  value={settings.address?.city || ''}
                  onChange={(e) => handleChange('address.city', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="State"
                  value={settings.address?.state || ''}
                  onChange={(e) => handleChange('address.state', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Pincode"
                  value={settings.address?.pincode || ''}
                  onChange={(e) => handleChange('address.pincode', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Country"
                  value={settings.address?.country || ''}
                  onChange={(e) => handleChange('address.country', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Contact Information
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={settings.contact?.phone || ''}
                  onChange={(e) => handleChange('contact.phone', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Mobile"
                  value={settings.contact?.mobile || ''}
                  onChange={(e) => handleChange('contact.mobile', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={settings.contact?.email || ''}
                  onChange={(e) => handleChange('contact.email', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Website"
                  value={settings.contact?.website || ''}
                  onChange={(e) => handleChange('contact.website', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  GST Information
                </Typography>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="GST Number"
                  value={settings.gst?.number || ''}
                  onChange={(e) => handleChange('gst.number', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.gst?.enabled || false}
                      onChange={(e) => handleChange('gst.enabled', e.target.checked)}
                      disabled={!isAdmin()}
                    />
                  }
                  label="Enable GST"
                />
              </Grid>
            </Grid>
          </FormCard>
        </TabPanel>

        {/* Tab 1: Milling Parameters */}
        <TabPanel value="1" sx={{ p: 0 }}>
          <FormCard title="Milling Recovery Rates" subtitle="Configure expected yield percentages for production">
            <Grid container spacing={4}>
              <Grid item xs={12}>
                <Typography gutterBottom>
                  Rice Recovery Rate: {Math.round(settings.millingRecoveryRate * 100)}%
                </Typography>
                <Slider
                  value={settings.millingRecoveryRate * 100}
                  onChange={(e, val) => handleChange('millingRecoveryRate', val / 100)}
                  min={50}
                  max={80}
                  step={1}
                  marks={[{ value: 50, label: '50%' }, { value: 67, label: '67%' }, { value: 80, label: '80%' }]}
                  disabled={!isAdmin()}
                />
                <Typography variant="caption" color="text.secondary">
                  Percentage of paddy weight converted to head rice.
                </Typography>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Husk Yield"
                  type="number"
                  value={Math.round(settings.huskYieldRate * 100)}
                  onChange={(e) => handleChange('huskYieldRate', parseFloat(e.target.value) / 100)}
                  InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                  disabled={!isAdmin()}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Bran Yield"
                  type="number"
                  value={Math.round(settings.branYieldRate * 100)}
                  onChange={(e) => handleChange('branYieldRate', parseFloat(e.target.value) / 100)}
                  InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                  disabled={!isAdmin()}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Broken Rice"
                  type="number"
                  value={Math.round(settings.brokenRiceRate * 100)}
                  onChange={(e) => handleChange('brokenRiceRate', parseFloat(e.target.value) / 100)}
                  InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                  disabled={!isAdmin()}
                />
              </Grid>
              <Grid item xs={12}>
                <Alert severity="info">
                  Total Yield: {Math.round((settings.millingRecoveryRate + settings.huskYieldRate + settings.branYieldRate + settings.brokenRiceRate) * 100)}%
                  (Should ideally sum to 100%)
                </Alert>
              </Grid>
            </Grid>
          </FormCard>
        </TabPanel>

        {/* Tab 2: Labor & Costs */}
        <TabPanel value="2" sx={{ p: 0 }}>
          <Stack spacing={3}>
            <FormCard title="Labor Costs" subtitle="Configure daily rates and staff counts">
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Labour Daily Rate"
                    type="number"
                    value={settings.labourDailyRate}
                    onChange={(e) => handleChange('labourDailyRate', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Number of Labourers"
                    type="number"
                    value={settings.numberOfLabourers}
                    onChange={(e) => handleChange('numberOfLabourers', parseInt(e.target.value))}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Work Days / Month"
                    type="number"
                    value={settings.workDaysPerMonth}
                    onChange={(e) => handleChange('workDaysPerMonth', parseInt(e.target.value))}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Driver Monthly Salary"
                    type="number"
                    value={settings.driverMonthlySalary}
                    onChange={(e) => handleChange('driverMonthlySalary', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
              </Grid>
            </FormCard>

            <FormCard title="Fixed Monthly Costs" subtitle="Recurring operational expenses">
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Loan Payments"
                    type="number"
                    value={settings.monthlyLoanPayment}
                    onChange={(e) => handleChange('monthlyLoanPayment', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Electricity"
                    type="number"
                    value={settings.electricityCost}
                    onChange={(e) => handleChange('electricityCost', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Water"
                    type="number"
                    value={settings.waterCost}
                    onChange={(e) => handleChange('waterCost', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="CCTV / Security"
                    type="number"
                    value={settings.cctvCost}
                    onChange={(e) => handleChange('cctvCost', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Internet / WiFi"
                    type="number"
                    value={settings.wifiCost}
                    onChange={(e) => handleChange('wifiCost', parseFloat(e.target.value))}
                    InputProps={{ startAdornment: <InputAdornment position="start">{settings.currencySymbol}</InputAdornment> }}
                    disabled={!isAdmin()}
                  />
                </Grid>
              </Grid>
            </FormCard>
          </Stack>
        </TabPanel>

        {/* Tab 3: Pricing & Tax */}
        <TabPanel value="3" sx={{ p: 0 }}>
          <Stack spacing={3}>
            <FormCard title="Currency Settings" subtitle="Configure currency and symbol">
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Currency Code"
                    value={settings.currency}
                    onChange={(e) => handleChange('currency', e.target.value.toUpperCase())}
                    disabled={!isAdmin()}
                    helperText="e.g., LKR, USD, EUR"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Currency Symbol"
                    value={settings.currencySymbol}
                    onChange={(e) => handleChange('currencySymbol', e.target.value)}
                    disabled={!isAdmin()}
                    helperText="e.g., Rs, $, €"
                  />
                </Grid>
              </Grid>
            </FormCard>

            <FormCard title="Profit Margins" subtitle="Target margins for automated pricing">
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Target Profit Margin"
                    type="number"
                    value={Math.round(settings.targetProfitMargin * 100)}
                    onChange={(e) => handleChange('targetProfitMargin', parseFloat(e.target.value) / 100)}
                    InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                    disabled={!isAdmin()}
                    helperText="Used to calculate suggested selling price"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Owner Salary Allocation"
                    type="number"
                    value={Math.round(settings.ownerSalaryPercentage * 100)}
                    onChange={(e) => handleChange('ownerSalaryPercentage', parseFloat(e.target.value) / 100)}
                    InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                    disabled={!isAdmin()}
                    helperText="% of net profit allocated for owner salary"
                  />
                </Grid>
              </Grid>
            </FormCard>

            <FormCard title="Tax Settings" subtitle="Configure GST rates">
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="GST Rate (%)"
                    type="number"
                    value={settings.taxSettings?.gstRate || 0}
                    onChange={(e) => handleChange('taxSettings.gstRate', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin()}
                    inputProps={{ min: 0, max: 100, step: 0.1 }}
                    helperText="Total GST rate"
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="CGST (%)"
                    type="number"
                    value={settings.taxSettings?.cgst || 0}
                    onChange={(e) => handleChange('taxSettings.cgst', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin()}
                    inputProps={{ min: 0, max: 100, step: 0.1 }}
                    helperText="Central GST"
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="SGST (%)"
                    type="number"
                    value={settings.taxSettings?.sgst || 0}
                    onChange={(e) => handleChange('taxSettings.sgst', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin()}
                    inputProps={{ min: 0, max: 100, step: 0.1 }}
                    helperText="State GST"
                  />
                </Grid>
              </Grid>
            </FormCard>
          </Stack>
        </TabPanel>

        {/* Tab 4: Invoice & Numbering */}
        <TabPanel value="4" sx={{ p: 0 }}>
          <Stack spacing={3}>
            <FormCard title="Auto-Numbering Settings" subtitle="Configure prefixes and formats for document numbering">
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Invoice Prefix"
                    value={settings.invoicePrefix}
                    onChange={(e) => handleChange('invoicePrefix', e.target.value)}
                    disabled={!isAdmin()}
                    helperText="e.g., INV, INVOICE"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Invoice Number Format (Digits)"
                    type="number"
                    value={settings.invoiceNumberFormat}
                    onChange={(e) => handleChange('invoiceNumberFormat', e.target.value)}
                    disabled={!isAdmin()}
                    helperText="Number of digits (e.g., 4 = 0001)"
                    inputProps={{ min: 1, max: 10 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Batch Prefix"
                    value={settings.batchPrefix}
                    onChange={(e) => handleChange('batchPrefix', e.target.value)}
                    disabled={!isAdmin()}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Batch Number Format (Digits)"
                    type="number"
                    value={settings.batchNumberFormat}
                    onChange={(e) => handleChange('batchNumberFormat', e.target.value)}
                    disabled={!isAdmin()}
                    inputProps={{ min: 1, max: 10 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Purchase Order Prefix"
                    value={settings.poPrefix}
                    onChange={(e) => handleChange('poPrefix', e.target.value)}
                    disabled={!isAdmin()}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="PO Number Format (Digits)"
                    type="number"
                    value={settings.poNumberFormat}
                    onChange={(e) => handleChange('poNumberFormat', e.target.value)}
                    disabled={!isAdmin()}
                    inputProps={{ min: 1, max: 10 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sales Order Prefix"
                    value={settings.salesOrderPrefix}
                    onChange={(e) => handleChange('salesOrderPrefix', e.target.value)}
                    disabled={!isAdmin()}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sales Order Format (Digits)"
                    type="number"
                    value={settings.salesOrderNumberFormat}
                    onChange={(e) => handleChange('salesOrderNumberFormat', e.target.value)}
                    disabled={!isAdmin()}
                    inputProps={{ min: 1, max: 10 }}
                  />
                </Grid>
              </Grid>
            </FormCard>

            <FormCard title="Invoice Template" subtitle="Customize invoice header and footer">
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Invoice Header"
                    multiline
                    rows={4}
                    value={settings.invoiceHeader || ''}
                    onChange={(e) => handleChange('invoiceHeader', e.target.value)}
                    disabled={!isAdmin()}
                    helperText="Custom header text to appear on invoices"
                    placeholder="e.g., Terms and Conditions: Payment due within 30 days"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Invoice Footer"
                    multiline
                    rows={3}
                    value={settings.invoiceFooter || ''}
                    onChange={(e) => handleChange('invoiceFooter', e.target.value)}
                    disabled={!isAdmin()}
                    helperText="Footer message to appear on all invoices"
                  />
                </Grid>
              </Grid>
            </FormCard>
          </Stack>
        </TabPanel>

        {/* Tab 5: Bank Details */}
        <TabPanel value="5" sx={{ p: 0 }}>
          <FormCard title="Bank Account Details" subtitle="Bank information for invoices and payments">
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Bank Name"
                  value={settings.bankDetails?.bankName || ''}
                  onChange={(e) => handleChange('bankDetails.bankName', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Account Number"
                  value={settings.bankDetails?.accountNumber || ''}
                  onChange={(e) => handleChange('bankDetails.accountNumber', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="IFSC Code"
                  value={settings.bankDetails?.ifscCode || ''}
                  onChange={(e) => handleChange('bankDetails.ifscCode', e.target.value.toUpperCase())}
                  disabled={!isAdmin()}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Branch"
                  value={settings.bankDetails?.branch || ''}
                  onChange={(e) => handleChange('bankDetails.branch', e.target.value)}
                  disabled={!isAdmin()}
                />
              </Grid>
            </Grid>
          </FormCard>
        </TabPanel>

        {/* Tab 6: Logo & Branding */}
        <TabPanel value="6" sx={{ p: 0 }}>
          <FormCard title="Logo & Branding" subtitle="Upload mill logo for invoices and reports">
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Logo URL"
                  value={settings.logo || ''}
                  onChange={(e) => handleChange('logo', e.target.value)}
                  disabled={!isAdmin()}
                  helperText="Enter logo image URL or leave empty"
                  placeholder="https://example.com/logo.png"
                />
              </Grid>

              {settings.logo && (
                <Grid item xs={12}>
                  <Box
                    sx={{
                      p: 2,
                      border: '1px dashed',
                      borderColor: 'divider',
                      borderRadius: 2,
                      textAlign: 'center',
                    }}
                  >
                    <img
                      src={settings.logo}
                      alt="Mill Logo"
                      style={{ maxWidth: '200px', maxHeight: '100px', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </Box>
                </Grid>
              )}

              <Grid item xs={12}>
                <Alert severity="info">
                  Logo will appear on invoices and reports. Recommended size: 200x100px. Supported formats: PNG, JPG, SVG
                </Alert>
              </Grid>
            </Grid>
          </FormCard>
        </TabPanel>
      </TabContext>

      {isAdmin() && (
        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button variant="outlined" onClick={handleReset} disabled={saving || !isDirty}>
            Reset Changes
          </Button>
          <ActionButton
            label={saving ? 'Saving...' : 'Save Changes'}
            icon={<SaveIcon />}
            loading={saving}
            disabled={!isDirty}
            onClick={handleSave}
          />
        </Box>
      )}
    </PageWrapper>
  );
};

export default Settings;
