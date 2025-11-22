import React from 'react';
import { Box, Stack, Typography, Chip } from '@mui/material';

const Footer = ({ compact = false }) => {
  const currentYear = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        width: '100%',
        px: { xs: 3, md: 5 },
        py: compact ? 2 : 3,
        borderTop: '1px solid rgba(15, 23, 42, 0.06)',
        backgroundColor: 'rgba(255,255,255,0.8)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between" alignItems="center">
        <Typography variant="body2" color="text.secondary">
          © {currentYear} Rice Mill ERP • Built for high-volume processing teams
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip label="Live Sync Enabled" color="success" size="small" variant="outlined" />
          <Typography variant="caption" color="text.secondary">
            Designed for modern mill operations
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
};

export default Footer;
