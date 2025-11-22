import React from 'react';
import { Box } from '@mui/material';

const PageWrapper = ({ children, sx = {}, ...props }) => {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 'none',
        px: { xs: 2, md: 3 },
        py: { xs: 3, md: 4 },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Box>
  );
};

export default PageWrapper;

