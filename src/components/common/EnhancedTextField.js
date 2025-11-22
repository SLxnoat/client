/**
 * EnhancedTextField Component
 * TextField with better UX and validation display
 */

import React from 'react';
import { TextField, Box, Typography } from '@mui/material';

const EnhancedTextField = ({
  label,
  helperText,
  error,
  required,
  fullWidth = true,
  sx = {},
  ...props
}) => {
  return (
    <Box sx={{ mb: 2.5, ...sx }}>
      <TextField
        label={label}
        helperText={helperText}
        error={error}
        required={required}
        fullWidth={fullWidth}
        variant="outlined"
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            '&:hover fieldset': {
              borderColor: 'primary.main',
            },
            '&.Mui-focused fieldset': {
              borderWidth: 2,
            },
          },
          '& .MuiInputLabel-root': {
            fontWeight: 500,
          },
        }}
        {...props}
      />
      {required && !props.value && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          * Required field
        </Typography>
      )}
    </Box>
  );
};

export default EnhancedTextField;

