/**
 * LoadingState Component
 * Consistent loading indicator with optional message
 */

import React from 'react';
import { Box, CircularProgress, Typography, LinearProgress } from '@mui/material';

const LoadingState = ({ message = 'Loading workspace data…', size = 48, fullScreen = false }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2.5,
        py: fullScreen ? 6 : 3,
        minHeight: fullScreen ? '55vh' : 'auto',
      }}
    >
      <Box
        sx={{
        width: size * 1.7,
        height: size * 1.7,
          borderRadius: '50%',
          background: 'rgba(31, 122, 77, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress size={size} thickness={4} />
      </Box>
      {message && (
        <Typography variant="body1" color="text.secondary">
          {message}
        </Typography>
      )}
      <Box sx={{ width: 240 }}>
        <LinearProgress />
      </Box>
    </Box>
  );
};

export default LoadingState;

