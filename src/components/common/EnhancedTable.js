/**
 * EnhancedTable Component
 * Improved table with better styling and features
 */

import React from 'react';
import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Box,
  Typography,
  LinearProgress,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

const EnhancedTable = ({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records available',
  sx = {},
  ...props
}) => {
  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <LinearProgress />
      </Box>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Paper
        sx={{
          borderRadius: 2.5,
          border: '1px dashed rgba(15,23,42,0.12)',
          p: 3,
          textAlign: 'center',
          background: 'linear-gradient(145deg, rgba(250,250,250,0.92), rgba(255,255,255,0.97))',
          ...sx,
        }}
      >
        <Typography variant="body1" color="text.secondary">
          {emptyMessage}
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer
      component={Paper}
      sx={{
        borderRadius: 2.5,
        boxShadow: '0 16px 30px rgba(15,23,42,0.08)',
        border: '1px solid rgba(15,23,42,0.05)',
        ...sx,
      }}
      {...props}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                key={column.id || column.field}
                align={column.align || 'left'}
                sx={{
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  bgcolor: alpha('#0f172a', 0.02),
                }}
              >
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow
              key={row.id || rowIndex}
              hover
              sx={{
                '&:nth-of-type(even)': {
                  backgroundColor: alpha('#0f172a', 0.015),
                },
                '&:last-child td': {
                  borderBottom: 0,
                },
              }}
            >
              {columns.map((column) => {
                const cellValue = column.render ? column.render(row[column.field], row) : row[column.field];
                return (
                  <TableCell key={column.id || column.field} align={column.align || 'left'}>
                    {cellValue}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default React.memo(EnhancedTable);
