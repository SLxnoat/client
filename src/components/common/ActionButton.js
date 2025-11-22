/**
 * ActionButton Component
 * Consistent action buttons with icons and loading states
 */

import React from 'react';
import { Button, CircularProgress, Box } from '@mui/material';

const ActionButton = ({
  label,
  icon,
  loading = false,
  loadingLabel = 'Processing',
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  fullWidth = false,
  sx = {},
  ...props
}) => {
  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      fullWidth={fullWidth}
      disabled={loading}
      startIcon={!loading && icon}
      sx={{
        borderRadius: 999,
        textTransform: 'none',
        fontWeight: 600,
        px: 3,
        boxShadow: loading ? 'none' : '0 12px 20px rgba(15, 23, 42, 0.08)',
        ...sx,
      }}
      {...props}
    >
      {loading ? (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
          <CircularProgress size={16} color="inherit" />
          <span>{loadingLabel}</span>
        </Box>
      ) : (
        label
      )}
    </Button>
  );
};

export default ActionButton;

