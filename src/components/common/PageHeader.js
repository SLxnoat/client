/**
 * PageHeader Component
 * Consistent page header with title, actions, and breadcrumbs
 */

import React, { useMemo } from 'react';
import { Box, Typography, Button, Breadcrumbs, Link, Stack, Tooltip, Chip } from '@mui/material';
import { NavigateNext, Home, InfoOutlined } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const PageHeader = ({
  title,
  subtitle,
  actions,
  breadcrumbs = true,
  icon: Icon,
  meta,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const crumbs = useMemo(() => {
    const paths = location.pathname.split('/').filter(Boolean);
    const result = [{ label: 'Dashboard', path: '/dashboard' }];

    paths.forEach((path, index) => {
      const fullPath = '/' + paths.slice(0, index + 1).join('/');
      const label = path
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      result.push({ label, path: fullPath });
    });

    return result;
  }, [location.pathname]);

  // Handle icon rendering - support both component and element
  const renderIcon = () => {
    if (!Icon) return null;

    // If it's already a React element, return it
    if (React.isValidElement(Icon)) {
      return Icon;
    }

    // If it's a component (function), create element from it
    if (typeof Icon === 'function') {
      return React.createElement(Icon);
    }

    return null;
  };

  const renderAction = (action, index) => {
    if (!action) return null;

    if (React.isValidElement(action)) {
      return React.cloneElement(action, { key: index });
    }

    const { label, icon, variant = 'contained', ...rest } = action;

    return (
      <Button key={index} {...rest} variant={variant} startIcon={icon}>
        {label}
      </Button>
    );
  };

  return (
    <Box sx={{ mb: 3 }}>
      {breadcrumbs && (
        <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 2 }}>
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            return isLast ? (
              <Typography key={crumb.path} color="text.primary" sx={{ fontWeight: 600 }}>
                {crumb.label}
              </Typography>
            ) : (
              <Link
                key={crumb.path}
                component="button"
                variant="body2"
                onClick={() => navigate(crumb.path)}
                sx={{
                  color: 'text.secondary',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  '&:hover': {
                    color: 'primary.main',
                  },
                }}
              >
                {index === 0 && <Home sx={{ fontSize: 16 }} />}
                {crumb.label}
              </Link>
            );
          })}
        </Breadcrumbs>
      )}

      <Box
        sx={{
          borderRadius: 3,
          p: { xs: 2.25, md: 3 },
          background: 'linear-gradient(135deg, rgba(31,122,77,0.1), rgba(14,165,233,0.1))',
          border: '1px solid rgba(15, 23, 42, 0.06)',
          boxShadow: '0 18px 30px rgba(15, 23, 42, 0.06)',
        }}
      >
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2.5}
          alignItems={{ xs: 'flex-start', lg: 'center' }}
          justifyContent="space-between"
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
            {Icon && (
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 20px 40px rgba(31, 122, 77, 0.35)',
                }}
              >
                {renderIcon()}
              </Box>
            )}
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.75 }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
                  {subtitle}
                </Typography>
              )}

              {meta && (
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
                  {meta.map((item) => (
                    <Tooltip key={item.label} title={item.tooltip || ''}>
                      <Chip
                        icon={item.icon || <InfoOutlined fontSize="small" />}
                        label={`${item.label}: ${item.value}`}
                        color={item.color || 'default'}
                        variant="filled"
                        size="small"
                        sx={{ fontWeight: 600, bgcolor: 'rgba(255,255,255,0.7)' }}
                      />
                    </Tooltip>
                  ))}
                </Stack>
              )}
            </Box>
          </Box>

          {actions && (
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              {Array.isArray(actions) ? actions.map((action, index) => renderAction(action, index)) : renderAction(actions, 0)}
            </Stack>
          )}
        </Stack>
      </Box>
    </Box>
  );
};

export default PageHeader;
