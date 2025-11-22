/**
 * EmptyState Component
 * Display when there's no data to show
 */

import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import { Inbox } from '@mui/icons-material';

const EmptyState = ({
  title = 'Nothing to show yet',
  message = 'Once data starts flowing in, you will see it visualised here in real time.',
  action,
  icon: Icon = Inbox,
}) => {
  return (
    <Box
      sx={{
        py: 5,
        px: 3,
        textAlign: 'center',
        borderRadius: 3,
        border: '1px dashed rgba(15, 23, 42, 0.12)',
        background: 'linear-gradient(145deg, rgba(248,250,252,0.85), rgba(255,255,255,0.95))',
      }}
    >
      <Box
        sx={{
          width: 96,
          height: 96,
          borderRadius: '50%',
          background: 'rgba(31, 122, 77, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 3,
        }}
      >
        <Icon sx={{ fontSize: 40, color: 'primary.main' }} />
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75 }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, maxWidth: 480, mx: 'auto' }}>
        {message}
      </Typography>

      {action && (
        <Stack direction="row" justifyContent="center">
          <Button variant="contained" {...action}>
            {action.label}
          </Button>
        </Stack>
      )}
    </Box>
  );
};

export default EmptyState;
