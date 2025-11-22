import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Box,
  Divider,
  Tooltip,
  Collapse,
  Typography,
  Chip,
  alpha,
} from '@mui/material';
import { ChevronLeft, ChevronRight, ExpandLess, ExpandMore } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getMenuItemsForRole } from '../../config/menuConfig';

const Sidebar = ({ open, onToggle, mobileOpen, onMobileToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [expandedItems, setExpandedItems] = useState({});

  const menuItems = user ? getMenuItemsForRole(user.role) : [];

  const handleNavigation = (path) => {
    navigate(path);
    // Close mobile drawer after navigation
    if (onMobileToggle) {
      onMobileToggle();
    }
  };

  const handleExpand = (text) => {
    setExpandedItems((prev) => ({
      ...prev,
      [text]: !prev[text],
    }));
  };

  const isActive = (path) => {
    if (!path) return false;
    const [basePath] = path.split('?');
    return location.pathname === basePath || location.pathname.startsWith(basePath + '/');
  };

  const renderMenuItem = (item, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems[item.text] || false;
    const active = isActive(item.path);

    return (
      <React.Fragment key={item.path || item.text}>
        {item.section && open && level === 0 && (
          <Box sx={{ px: 3, pt: 3 }}>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.6)', letterSpacing: '0.3em' }}>
              {item.section}
            </Typography>
            <Divider sx={{ borderColor: alpha('#ffffff', 0.08) }} />
          </Box>
        )}

        <Tooltip title={!open ? item.text : ''} placement="right">
          <ListItem
            disablePadding
            sx={{
              pl: level * 2,
              '& .MuiListItemButton-root': {
                minHeight: 48,
                justifyContent: open ? 'flex-start' : 'center',
                px: open ? 2.5 : 1.5,
              },
            }}
          >
            <ListItemButton
              selected={active && !hasChildren}
              onClick={() => {
                if (hasChildren) {
                  handleExpand(item.text);
                } else {
                  handleNavigation(item.path);
                }
              }}
              sx={{
                mx: open ? 1 : 0,
                borderRadius: 2,
                color: 'rgba(255,255,255,0.75)',
                '&.Mui-selected': {
                  backgroundColor: alpha('#ffffff', 0.12),
                  color: '#fff',
                },
                '&:hover': {
                  backgroundColor: alpha('#ffffff', 0.08),
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 2 : 0,
                  color: active ? '#ffffff' : 'rgba(255,255,255,0.8)',
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>
              {open && (
                <>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.95rem',
                      fontWeight: active ? 600 : 500,
                    }}
                  />
                  {hasChildren && (
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExpand(item.text);
                      }}
                      sx={{ ml: 'auto', color: 'inherit' }}
                    >
                      {isExpanded ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  )}
                </>
              )}
            </ListItemButton>
          </ListItem>
        </Tooltip>

        {hasChildren && open && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children.map((child) => renderMenuItem(child, level + 1))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  const drawerWidth = open ? 296 : 92;

  const drawerContent = (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'space-between' : 'center',
          px: open ? 2.5 : 1,
          py: 2,
          minHeight: 72,
        }}
      >
        {open && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Rice Mill ERP
            </Typography>
            <Chip
              label="Live"
              color="success"
              size="small"
              sx={{ mt: 0.5, fontWeight: 600, borderRadius: 999 }}
            />
          </Box>
        )}
        <IconButton
          onClick={onToggle}
          sx={{
            color: '#f8fafc',
            display: { xs: 'none', md: 'inline-flex' }, // Hide toggle button on mobile drawer
            '&:hover': {
              backgroundColor: alpha('#ffffff', 0.12),
            },
          }}
        >
          {open ? <ChevronLeft /> : <ChevronRight />}
        </IconButton>
      </Box>

      <Divider sx={{ borderColor: alpha('#ffffff', 0.12) }} />

      <List sx={{ flexGrow: 1, pt: 0.5 }}>
        {menuItems.length > 0 ? (
          menuItems.map((item) => renderMenuItem(item))
        ) : (
          <Box sx={{ px: 3, py: 4, color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>No modules assigned to this role yet.</Box>
        )}
      </List>

      {user && (
        <Box
          sx={{
            mx: open ? 2 : 1,
            p: open ? 2 : 1,
            borderRadius: 2,
            bgcolor: alpha('#ffffff', 0.08),
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {open ? user.name : user.name?.charAt(0)}
          </Typography>
          {open && (
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', textTransform: 'capitalize' }}>
              {user.role?.replace('_', ' ')}
            </Typography>
          )}
        </Box>
      )}
    </>
  );

  return (
    <>
      {/* Desktop Permanent Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          display: { xs: 'none', md: 'flex' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            transition: 'width 0.3s ease',
            overflowX: 'hidden',
            background: 'linear-gradient(180deg, #0c2018 0%, #123227 40%, #0d1b15 100%)',
            color: '#f8fafc',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            paddingBottom: 2,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Mobile Temporary Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileToggle}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: 280,
            boxSizing: 'border-box',
            background: 'linear-gradient(180deg, #0c2018 0%, #123227 40%, #0d1b15 100%)',
            color: '#f8fafc',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            paddingBottom: 2,
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;
