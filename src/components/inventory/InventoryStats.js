import React from 'react';
import { Box, Grid, Card, CardContent, Typography, Stack, Chip } from '@mui/material';
import { Factory as RawIcon, Inventory2 as FinishedIcon, Warning as WarningIcon, Assessment as ValueIcon } from '@mui/icons-material';

const InventoryStats = ({ totalRawMaterials, totalFinishedGoods, lowStockItems, totalValue }) => {
  const statsData = [
    {
      title: 'Raw Materials',
      value: totalRawMaterials,
      subtitle: 'Active items',
      color: 'info.main',
      icon: RawIcon,
      bgColor: 'info.light',
    },
    {
      title: 'Finished Goods',
      value: totalFinishedGoods,
      subtitle: 'Ready to ship',
      color: 'success.main',
      icon: FinishedIcon,
      bgColor: 'success.light',
    },
    {
      title: 'Low Stock Alert',
      value: lowStockItems,
      subtitle: 'Need attention',
      color: 'warning.main',
      icon: WarningIcon,
      bgColor: lowStockItems > 0 ? 'warning.light' : 'grey.100',
    },
    {
      title: 'Total Value',
      value: `${totalValue.toLocaleString()} units`,
      subtitle: 'Combined inventory',
      color: 'primary.main',
      icon: ValueIcon,
      bgColor: 'primary.light',
    },
  ];

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
        Inventory Overview
      </Typography>

      <Grid container spacing={3}>
        {statsData.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                height: '100%',
                transition: 'transform 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3,
                },
                border: stat.title === 'Low Stock Alert' && lowStockItems > 0 ? '1px solid' : 'none',
                borderColor: 'warning.main',
              }}
            >
              <CardContent sx={{ p: 2, textAlign: 'center' }}>
                <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 1 }}>
                  {stat.title === 'Low Stock Alert' && lowStockItems > 0 && (
                    <WarningIcon sx={{ color: 'warning.main', fontSize: 16 }} />
                  )}
                </Stack>

                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 'bold',
                    color: stat.color,
                    mb: 1,
                    fontSize: typeof stat.value === 'number' ? '2.5rem' : '1.5rem'
                  }}
                >
                  {stat.value}
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 'medium',
                    mb: 0.5,
                    color: 'text.primary'
                  }}
                >
                  {stat.title}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: stat.title === 'Low Stock Alert' ? 'warning.main' : 'text.secondary',
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: stat.title === 'Low Stock Alert' && lowStockItems > 0 ? 'bold' : 'normal',
                  }}
                >
                  {stat.subtitle}
                  {stat.title === 'Raw Materials' && ` (${Math.max(3, totalRawMaterials)} types)`}
                  {stat.title === 'Finished Goods' && ` (${totalFinishedGoods} products)`}
                </Typography>

                {/* Icon */}
                <Box
                  sx={{
                    mt: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    opacity: 0.7,
                  }}
                >
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: '50%',
                      bgcolor: stat.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <stat.icon sx={{ fontSize: 24, color: stat.color }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Additional inventory insights */}
      <Box sx={{ mt: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'medium' }}>
          Inventory Health Summary
        </Typography>

        <Stack direction="row" spacing={4} alignItems="center" sx={{ flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={`${lowStockItems} Low Stock`}
              size="small"
              color={lowStockItems > 0 ? 'warning' : 'default'}
              variant={lowStockItems > 0 ? 'filled' : 'outlined'}
            />
          </Box>

          <Typography variant="body2" color="text.secondary">
            Total Items: <strong>{totalRawMaterials + totalFinishedGoods}</strong>
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Stock Categories: <strong>3 types of raw materials</strong>
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Product Categories: <strong>{['White Rice', 'By-product'].length} product types</strong>
          </Typography>
        </Stack>

        {lowStockItems > 0 && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1, border: '1px solid', borderColor: 'warning.main' }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              ⚠️ Attention Required: {lowStockItems} items are below minimum stock levels
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Replenish these items soon to avoid production delays.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default InventoryStats;
