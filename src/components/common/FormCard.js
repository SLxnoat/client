/**
 * FormCard Component
 * Enhanced card wrapper for forms with consistent styling
 */

import React from 'react';
import { Card, CardContent, Typography, Box, Divider, Stack } from '@mui/material';

const FormCard = ({
  title,
  subtitle,
  children,
  actions,
  headerActions = null,
  sx = {},
  ...props
}) => {
  return (
    <Card
      sx={{
        position: 'relative',
        // overflow: 'hidden', // Removed to allow scrolling if content overflows
        borderRadius: 3,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(249,250,251,0.9) 100%)',
        boxShadow: '0 30px 60px rgba(15, 23, 42, 0.08)',
        ...sx,
      }}
      {...props}
    >
      {(title || subtitle) && (
        <>
          <Box
            sx={{
              p: 3,
              pb: 2,
              display: 'flex',
              alignItems: { xs: 'flex-start', md: 'center' },
              gap: 2,
              justifyContent: 'space-between',
            }}
          >
            <Box>
              {title && (
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="body2" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
            </Box>
            {headerActions && <Stack direction="row" spacing={1.5}>{headerActions}</Stack>}
          </Box>
          <Divider />
        </>
      )}

      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>{children}</CardContent>

      {actions && (
        <>
          <Divider />
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'flex-end', gap: 1.5, flexWrap: 'wrap' }}>{actions}</Box>
        </>
      )}
    </Card>
  );
};

export default FormCard;

