import React from 'react';
import { Card, CardContent, Typography, Box, Stack, Chip } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';

/**
 * StatCard
 * Compact KPI card with icon, headline value, delta indicator, and helper text.
 */
const StatCard = ({
  title,
  value,
  subtitle,
  trendLabel,
  trendValue,
  trendDirection = 'up',
  icon,
  color = 'primary',
}) => {
  const theme = useTheme();
  const paletteColor = theme.palette[color] || theme.palette.primary;
  const trendColor = trendDirection === 'down' ? theme.palette.error.main : theme.palette.success.main;

  return (
    <Card
      sx={{
        borderRadius: 4,
        border: `1px solid ${alpha(paletteColor.main, 0.2)}`,
        background: `linear-gradient(135deg, ${alpha(paletteColor.light, 0.15)}, ${alpha(paletteColor.dark, 0.15)})`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backdropFilter: 'blur(6px)',
          backgroundColor: alpha('#ffffff', 0.8),
        }}
      />
      <CardContent sx={{ position: 'relative', zIndex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 700 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>

          {icon && (
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 3,
                bgcolor: alpha(paletteColor.main, 0.12),
                color: paletteColor.main,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {React.isValidElement(icon) ? icon : null}
            </Box>
          )}
        </Stack>

        {trendLabel && (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2 }} flexWrap="wrap">
            <Chip
              size="small"
              label={`${trendDirection === 'down' ? '▼' : '▲'} ${trendValue}`}
              sx={{
                bgcolor: alpha(trendColor, 0.15),
                color: trendColor,
                fontWeight: 600,
              }}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {trendLabel}
            </Typography>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

export default React.memo(StatCard);

