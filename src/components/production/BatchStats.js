import React from 'react';
import { Box, Grid, Card, CardContent, Typography, Stack } from '@mui/material';
import { Factory as FactoryIcon, RiceBowl as RiceIcon, CallSplit as BranIcon, TimeToLeave as DurationIcon } from '@mui/icons-material';

const BatchStats = ({ batches }) => {
  // Calculate stats
  const totalBatches = batches.length;
  const completedBatches = batches.filter(b => b.status === 'Completed').length;
  const totalPaddyProcessed = batches.reduce((sum, batch) => sum + batch.quantity, 0);
  const totalRiceProduced = batches.reduce((sum, batch) => sum + (batch.yield || 0), 0);
  const totalBrokenRice = batches.reduce((sum, batch) => sum + (batch.brokenRice || 0), 0);
  const totalBran = batches.reduce((sum, batch) => sum + (batch.bran || 0), 0);

  const statsData = [
    {
      title: 'Total Batches',
      value: totalBatches,
      subtitle: `${completedBatches} completed`,
      color: 'primary.main',
      icon: FactoryIcon,
    },
    {
      title: 'Paddy Processed',
      value: `${totalPaddyProcessed.toLocaleString()} kg`,
      subtitle: 'Total input',
      color: 'warning.main',
      icon: null,
    },
    {
      title: 'Rice Produced',
      value: `${totalRiceProduced.toLocaleString()} kg`,
      subtitle: `${((totalRiceProduced / totalPaddyProcessed) * 100).toFixed(1)}% yield`,
      color: 'success.main',
      icon: RiceIcon,
    },
    {
      title: 'Broken Rice',
      value: `${totalBrokenRice.toLocaleString()} kg`,
      subtitle: 'By-product',
      color: 'secondary.main',
      icon: null,
    },
    {
      title: 'Bran/Husk',
      value: `${totalBran.toLocaleString()} kg`,
      subtitle: 'By-product',
      color: 'orange',
      icon: BranIcon,
    },
    {
      title: 'Avg. Duration',
      value: '8.5 hrs',
      subtitle: 'Per batch',
      color: 'info.main',
      icon: DurationIcon,
    },
  ];

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
        Production Summary
      </Typography>

      <Grid container spacing={3}>
        {statsData.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <Card
              sx={{
                height: '100%',
                transition: 'transform 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3,
                },
              }}
            >
              <CardContent sx={{ p: 2, textAlign: 'center' }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 'bold',
                    color: stat.color,
                    mb: 1
                  }}
                >
                  {typeof stat.value === 'number' && stat.value > 999 ?
                    `${(stat.value / 1000).toFixed(1)}k` :
                    stat.value
                  }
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
                    color: 'text.secondary',
                    display: 'block',
                    fontSize: '0.75rem'
                  }}
                >
                  {stat.subtitle}
                </Typography>

                {/* Optional icon */}
                {stat.icon && (
                  <Box
                    sx={{
                      mt: 1,
                      display: 'flex',
                      justifyContent: 'center',
                      opacity: 0.7
                    }}
                  >
                    <stat.icon sx={{ fontSize: 20, color: stat.color }} />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Overall efficiency */}
      <Box sx={{ mt: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'medium' }}>
          Overall Efficiency
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Milling Yield: {totalPaddyProcessed > 0 ? ((totalRiceProduced / totalPaddyProcessed) * 100).toFixed(1) : 0}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Target: 65-70% | By-products: {((totalBrokenRice + totalBran) / totalPaddyProcessed * 100).toFixed(1)}%
            </Typography>
          </Box>
          <Box sx={{ minWidth: 200 }}>
            <Typography variant="body2" gutterBottom>
              Batch Progress Distribution
            </Typography>
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption">Completed</Typography>
                <Typography variant="caption" color="success.main">
                  {totalBatches > 0 ? ((completedBatches / totalBatches) * 100).toFixed(0) : 0}%
                </Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption">In Progress</Typography>
                <Typography variant="caption" color="warning.main">
                  {((totalBatches - completedBatches) / Math.max(totalBatches, 1) * 100).toFixed(0)}%
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default BatchStats;
