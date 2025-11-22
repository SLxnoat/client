import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Container, Box, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Stack, Alert, Card, CardContent, Grid, Chip, Typography, Button } from '@mui/material';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Tab } from '@mui/material';
import { Add as AddIcon, Search as SearchIcon, Loop, Warehouse, Inventory as InventoryIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { inventoryAPI } from '../services/apiClient';
import { useAuth } from '../contexts/AuthContext';
import { PageHeader, StatCard, ActionButton, LoadingState, EmptyState, ExportMenu } from '../components/common';
import InventoryStats from '../components/inventory/InventoryStats';
import RawMaterialsTable from '../components/inventory/RawMaterialsTable';
import FinishedGoodsTable from '../components/inventory/FinishedGoodsTable';
import InventoryForm from '../components/inventory/InventoryForm';
import StockHistoryDialog from '../components/inventory/StockHistoryDialog';

// Helper to transform raw materials data for UI
const transformRawMaterial = (item) => ({
  ...item,
  _id: item._id,
  name: item.paddyType || item.name || 'Unknown',
  type: item.category || item.type || 'paddy',
  quantity: item.quantityKg || item.quantity || 0,
  unit: item.unit || 'kg',
  supplier: item.supplier,
  lastUpdated: item.updatedAt || item.lastUpdated,
});

// Helper to transform finished goods data for UI
const transformFinishedGood = (item) => ({
  ...item,
  _id: item._id,
  productName: item.paddyType && item.riceGrade ? `${item.paddyType} Rice - ${item.riceGrade}` : item.name || 'Unknown Product',
  batchNo: item.batchId?.batchNumber || item.batchId || 'N/A',
  quantity: item.weightKg || item.quantity || 0,
  unit: 'kg',
  status: item.status,
  lastUpdated: item.updatedAt || item.lastUpdated,
});

const Inventory = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('raw');
  const [rawMaterials, setRawMaterials] = useState([]);
  const [finishedGoods, setFinishedGoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
  const [historyDialog, setHistoryDialog] = useState({ open: false, item: null });

  // Check auth on mount
  const fetchInventory = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError('');
        } else {
          setRefreshing(true);
        }

        const [rawResponse, finishedResponse] = await Promise.all([inventoryAPI.getRawMaterials(), inventoryAPI.getFinishedGoods()]);

        if (rawResponse.data?.materials) {
          setRawMaterials(rawResponse.data.materials.map(transformRawMaterial));
        }
        if (finishedResponse.data?.goods) {
          setFinishedGoods(finishedResponse.data.goods.map(transformFinishedGood));
        }
      } catch (err) {
        console.error('Failed to fetch inventory:', err);
        setError('Failed to load inventory. Please check your connection and try again.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchInventory();
  }, [fetchInventory, isAuthenticated, navigate]);

  // Combined inventory for stats
  const allItems = [...rawMaterials, ...finishedGoods];

  // Create new inventory item
  const handleCreateItem = async (itemData) => {
    try {
      setError('');
      let response;

      if (activeTab === 'raw') {
        response = await inventoryAPI.createRawMaterial(itemData);
        if (response.data?.material) {
          setRawMaterials([response.data.material, ...rawMaterials]);
        }
      } else {
        response = await inventoryAPI.createFinishedGood(itemData);
        if (response.data?.good) {
          setFinishedGoods([response.data.good, ...finishedGoods]);
        }
      }

      setFormOpen(false);
      await fetchInventory({ silent: true }); // Refresh data
    } catch (err) {
      console.error('Failed to create item:', err);
      setError('Failed to add item. Please try again.');
    }
  };

  // Update inventory item
  const handleUpdateItem = async (itemId, itemData) => {
    try {
      setError('');

      if (activeTab === 'raw') {
        await inventoryAPI.updateRawMaterial(itemId, itemData);
      } else {
        await inventoryAPI.updateFinishedGood(itemId, itemData);
      }

      setFormOpen(false);
      setEditingItem(null);
      await fetchInventory({ silent: true }); // Refresh data
    } catch (err) {
      console.error('Failed to update item:', err);
      setError('Failed to update item. Please try again.');
    }
  };

  // Delete inventory item
  const handleDeleteItem = async () => {
    if (!deleteDialog.item) return;

    try {
      const itemId = deleteDialog.item._id;
      setError('');

      if (activeTab === 'raw') {
        await inventoryAPI.deleteRawMaterial(itemId);
      } else {
        await inventoryAPI.deleteFinishedGood(itemId);
      }

      setDeleteDialog({ open: false, item: null });
      await fetchInventory({ silent: true }); // Refresh data
    } catch (err) {
      console.error('Failed to delete item:', err);
      setError('Failed to delete item. Please try again.');
    }
  };

  // Adjust stock quantity
  const handleAdjustStock = async (itemId, adjustment) => {
    try {
      const reason = "Manual adjustment via UI";
      if (activeTab === 'raw') {
        await inventoryAPI.adjustRawMaterialStock(itemId, { adjustment, reason });
      } else {
        await inventoryAPI.adjustFinishedGoodStock(itemId, { adjustment, reason });
      }
      await fetchInventory(); // Refresh data
    } catch (err) {
      console.error('Failed to adjust stock:', err);
      setError('Failed to adjust stock level.');
    }
  };

  // Action handlers
  const handleEdit = (item) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleDelete = (item) => {
    setDeleteDialog({ open: true, item });
  };

  const handleViewHistory = (item) => {
    setHistoryDialog({ open: true, item });
  };

  // Filter data based on search with null-safe checks
  const filteredRawMaterials = rawMaterials.filter(item => {
    const searchLower = searchTerm.toLowerCase();
    const name = (item?.paddyType || item?.name || '').toLowerCase();
    const category = (item?.category || item?.type || '').toLowerCase();
    const id = (item?._id || '').toLowerCase();

    return name.includes(searchLower) || category.includes(searchLower) || id.includes(searchLower);
  });

  const filteredFinishedGoods = finishedGoods.filter(item => {
    const searchLower = searchTerm.toLowerCase();
    const name = (item?.paddyType || item?.productName || item?.name || '').toLowerCase();
    const grade = (item?.riceGrade || item?.grade || '').toLowerCase();
    const id = (item?._id || '').toLowerCase();

    return name.includes(searchLower) || grade.includes(searchLower) || id.includes(searchLower);
  });

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const stats = useMemo(() => {
    const totalRawQty = rawMaterials.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const totalFinishedQty = finishedGoods.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const lowStockItems = [...rawMaterials, ...finishedGoods].filter((item) => (item.quantity || 0) <= (item.minimumStock || 0)).length;

    return {
      rawCount: rawMaterials.length,
      finishedCount: finishedGoods.length,
      lowStock: lowStockItems,
      totalQty: totalRawQty + totalFinishedQty,
    };
  }, [rawMaterials, finishedGoods]);

  const headerMeta = [
    { label: 'Raw materials', value: stats.rawCount },
    { label: 'Finished goods', value: stats.finishedCount },
    { label: 'Low stock items', value: stats.lowStock, color: stats.lowStock ? 'warning' : 'default' },
  ];

  if (loading) {
    return <LoadingState message="Loading inventory..." fullScreen />;
  }

  return (
    <>
      <PageHeader
        title="Inventory Management"
        subtitle="Track raw materials, finished goods, and stock adjustments"
        icon={Warehouse}
        meta={headerMeta}
        actions={[
          <ActionButton
            key="refresh"
            label={refreshing ? 'Refreshing...' : 'Refresh'}
            icon={<Loop />}
            loading={refreshing}
            variant="outlined"
            onClick={() => fetchInventory({ silent: true })}
          />,
          <ExportMenu
            key="export"
            onExportPDF={() => {
              if (activeTab === 'raw') {
                import('../utils/exportUtils').then(utils => utils.exportInventoryToPDF(filteredRawMaterials));
              } else {
                import('../utils/exportUtils').then(utils => utils.exportInventoryToPDF(filteredFinishedGoods));
              }
            }}
            onExportExcel={() => {
              if (activeTab === 'raw') {
                import('../utils/exportUtils').then(utils => utils.exportInventoryToExcel(filteredRawMaterials));
              } else {
                import('../utils/exportUtils').then(utils => utils.exportInventoryToExcel(filteredFinishedGoods));
              }
            }}
          />,
          <ActionButton
            key="add"
            label="Add Item"
            icon={<AddIcon />}
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
          />,
        ]}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 1.5 }}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Raw Materials"
            value={`${stats.rawCount} SKUs`}
            subtitle={`Total qty: ${stats.totalQty.toLocaleString()} kg`}
            icon={<InventoryIcon />}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Finished Goods"
            value={`${stats.finishedCount} SKUs`}
            subtitle={`Low stock: ${stats.lowStock}`}
            icon={<Warehouse />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Total Stock"
            value={`${stats.totalQty.toLocaleString()} kg`}
            subtitle="Combined raw + finished"
            icon={<InventoryIcon />}
            color="secondary"
          />
        </Grid>
      </Grid>

      {/* Tabs Navigation */}
      <TabContext value={activeTab}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <TabList onChange={handleTabChange} aria-label="inventory tabs">
            <Tab label="Raw Materials" value="raw" />
            <Tab label="Finished Goods" value="finished" />
          </TabList>
        </Box>

        {/* Search Bar */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search by Item ID, Name, or Category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ color: 'action.active', mr: 1 }} />,
              }}
              size="small"
            />
          </CardContent>
        </Card>

        <TabPanel value="raw" sx={{ p: 0 }}>
          {filteredRawMaterials.length === 0 ? (
            <EmptyState
              title="No raw materials found"
              message="Click “Add Item” to register your first raw material."
              action={{
                label: 'Add Item',
                onClick: () => {
                  setEditingItem(null);
                  setFormOpen(true);
                },
              }}
            />
          ) : (
            <RawMaterialsTable
              items={filteredRawMaterials}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAdjustStock={handleAdjustStock}
              onViewHistory={handleViewHistory}
              loading={loading}
            />
          )}
        </TabPanel>

        <TabPanel value="finished" sx={{ p: 0 }}>
          {filteredFinishedGoods.length === 0 ? (
            <EmptyState
              title="No finished goods found"
              message="Click “Add Item” to register a finished good."
              action={{
                label: 'Add Item',
                onClick: () => {
                  setEditingItem(null);
                  setFormOpen(true);
                },
              }}
            />
          ) : (
            <FinishedGoodsTable
              items={filteredFinishedGoods}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAdjustStock={handleAdjustStock}
              onViewHistory={handleViewHistory}
              loading={loading}
            />
          )}
        </TabPanel>
      </TabContext>

      {/* Add/Edit Form Dialog */}
      <InventoryForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingItem(null); }}
        onSave={editingItem ? (data) => handleUpdateItem(editingItem._id, data) : handleCreateItem}
        initialData={editingItem}
        type={activeTab}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null })}
        aria-labelledby="delete-dialog-title"
      >
        <DialogTitle id="delete-dialog-title">
          Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete inventory item <strong>{deleteDialog.item?.name || deleteDialog.item?.productName}</strong>?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, item: null })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteItem} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Stock History Dialog */}
      <StockHistoryDialog
        open={historyDialog.open}
        onClose={() => setHistoryDialog({ open: false, item: null })}
        item={historyDialog.item}
      />
    </>
  );
};

export default Inventory;
