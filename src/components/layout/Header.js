import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
  alpha,
  TextField,
  InputAdornment,
  Stack,
  useTheme,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  AccountCircle,
  Menu as MenuIcon,
  Search as SearchIcon,
  SettingsOutlined,
  KeyboardArrowDown,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import NotificationPanel from './NotificationPanel';

const Header = ({ sidebarWidth, onToggleSidebar, sidebarOpen, onMobileDrawerToggle }) => {
  const { user, logout } = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
  };

  // Helper to get page title based on current path
  const getPageTitle = (path) => {
    if (path === '/' || path === '/dashboard') return 'Dashboard';
    if (path.startsWith('/inventory')) return 'Inventory Management';
    if (path.startsWith('/production')) return 'Production Control';
    if (path.startsWith('/sales')) return 'Sales & Orders';
    if (path.startsWith('/purchases')) return 'Procurement & Purchases';
    if (path.startsWith('/accounting')) return 'Finance & Accounting';
    if (path.startsWith('/reports')) return 'Reports & Analytics';
    if (path.startsWith('/settings')) return 'System Settings';
    if (path.startsWith('/users')) return 'User Management';
    if (path.startsWith('/profile')) return 'My Profile';
    return 'Rice Mill Management';
  };

  const pageTitle = getPageTitle(location.pathname);

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const timeLabel = currentTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { xs: '100%', md: `calc(100% - ${sidebarWidth}px)` },
        ml: { xs: 0, md: `${sidebarWidth}px` },
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        backdropFilter: 'blur(12px)',
        backgroundColor: alpha('#ffffff', 0.85),
        borderBottom: `1px solid ${alpha('#0f172a', 0.05)}`,
        color: 'text.primary',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar
        sx={{
          minHeight: 72,
          px: { xs: 2, md: 4 },
          gap: 2,
          justifyContent: 'space-between',
        }}
      >
        {/* Left Section: Toggle & Date/Time */}
        <Stack direction="row" alignItems="center" spacing={2}>
          <IconButton
            onClick={onMobileDrawerToggle}
            edge="start"
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
              color: 'text.secondary',
            }}
          >
            <MenuIcon />
          </IconButton>

          {/* Date & Time moved to Left */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
              {dateLabel}
            </Typography>
            <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'primary.main' }} />
            <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600, fontFamily: 'monospace', letterSpacing: '0.05em' }}>
              {timeLabel}
            </Typography>
          </Stack>
        </Stack>

        {/* Center Section: Search */}
        <Box
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: 480,
            width: '100%',
            display: { xs: 'none', md: 'block' },
          }}
        >
          <TextField
            fullWidth
            placeholder="Search anything..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    sx={{
                      color: searchFocused ? 'primary.main' : 'text.disabled',
                      transition: 'color 0.2s',
                    }}
                  />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: searchFocused ? '#ffffff' : alpha('#f1f5f9', 0.8),
                boxShadow: searchFocused ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.2s ease',
                borderRadius: '50px',
                pl: 2,
                height: 44,
                '& fieldset': { border: searchFocused ? `1px solid ${theme.palette.primary.main}` : 'none' },
                '&:hover': { bgcolor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
              },
            }}
          />
        </Box>

        {/* Right Section: Actions */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          <NotificationPanel />

          <Tooltip title="Settings">
            <IconButton
              onClick={() => navigate('/settings')}
              sx={{
                color: 'text.secondary',
                transition: 'all 0.2s',
                '&:hover': { color: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.1) },
              }}
            >
              <SettingsOutlined />
            </IconButton>
          </Tooltip>

          {/* Profile Dropdown */}
          <Box
            onClick={handleMenu}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              pl: 1,
              pr: 0.5,
              py: 0.5,
              ml: 1,
              cursor: 'pointer',
              borderRadius: '50px',
              transition: 'all 0.2s',
              border: `1px solid ${alpha('#0f172a', 0.05)}`,
              '&:hover': { bgcolor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
            }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'primary.main',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 700,
              }}
            >
              {user?.name?.charAt(0) || 'A'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', lg: 'block' }, pr: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {user?.name?.split(' ')[0] || 'Admin'}
              </Typography>
            </Box>
            <KeyboardArrowDown sx={{ color: 'text.disabled', display: { xs: 'none', lg: 'block' }, fontSize: 18 }} />
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            onClick={handleClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: {
                mt: 1.5,
                minWidth: 200,
                boxShadow: '0 20px 40px rgba(15, 23, 42, 0.15)',
                borderRadius: '16px',
                border: `1px solid ${alpha('#0f172a', 0.08)}`,
              },
            }}
          >
            <MenuItem onClick={() => navigate('/profile')}>
              <AccountCircle sx={{ mr: 2, color: 'text.secondary' }} /> Profile
            </MenuItem>
            <MenuItem onClick={() => navigate('/settings')}>
              <SettingsOutlined sx={{ mr: 2, color: 'text.secondary' }} /> Settings
            </MenuItem>
            <Divider sx={{ my: 1 }} />
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <LogoutIcon sx={{ mr: 2 }} /> Logout
            </MenuItem>
          </Menu>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
