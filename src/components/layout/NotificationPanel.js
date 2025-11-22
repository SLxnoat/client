import React, { useState, useEffect } from 'react';
import {
    Box,
    Popover,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Typography,
    IconButton,
    Badge,
    Divider,
    Button,
    Chip,
    CircularProgress,
} from '@mui/material';
import {
    Notifications as NotificationsIcon,
    CheckCircle as CheckCircleIcon,
    Warning as WarningIcon,
    Error as ErrorIcon,
    Info as InfoIcon,
    Close as CloseIcon,
    DoneAll as DoneAllIcon,
} from '@mui/icons-material';
import { notificationsAPI } from '../../services/apiClient';
import { useNavigate } from 'react-router-dom';

// Format relative time
const formatTimestamp = (timestamp) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diff = Math.floor((now - date) / 1000); // seconds

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString();
};

const NotificationPanel = () => {
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [pollingInterval, setPollingInterval] = useState(null);

    const open = Boolean(anchorEl);

    // Fetch notifications
    const fetchNotifications = async () => {
        try {
            const response = await notificationsAPI.getNotifications({ limit: 20 });
            if (response.data?.notifications) {
                setNotifications(response.data.notifications);
                setUnreadCount(response.data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    // Initial fetch and setup polling
    useEffect(() => {
        fetchNotifications();

        // Poll every 30 seconds for new notifications
        const interval = setInterval(fetchNotifications, 30000);
        setPollingInterval(interval);

        return () => {
            if (interval) clearInterval(interval);
        };
    }, []);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleNotificationClick = async (notification) => {
        try {
            // Mark as read
            if (!notification.isRead) {
                await notificationsAPI.markAsRead(notification._id);
                await fetchNotifications();
            }

            // Navigate if link exists
            if (notification.link) {
                navigate(notification.link);
            }

            handleClose();
        } catch (error) {
            console.error('Error handling notification click:', error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            setLoading(true);
            await notificationsAPI.markAllAsRead();
            await fetchNotifications();
        } catch (error) {
            console.error('Error marking all as read:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClearRead = async () => {
        try {
            setLoading(true);
            await notificationsAPI.clearRead();
            await fetchNotifications();
        } catch (error) {
            console.error('Error clearing read notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const getNotificationIcon = (type) => {
        const iconProps = { sx: { fontSize: 20 } };
        switch (type) {
            case 'success':
                return <CheckCircleIcon {...iconProps} color="success" />;
            case 'warning':
                return <WarningIcon {...iconProps} color="warning" />;
            case 'error':
                return <ErrorIcon {...iconProps} color="error" />;
            default:
                return <InfoIcon {...iconProps} color="info" />;
        }
    };

    return (
        <>
            <IconButton color="inherit" onClick={handleClick}>
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: {
                        width: 400,
                        maxHeight: 600,
                        mt: 1.5,
                        borderRadius: 4,
                        border: '1px solid rgba(15,23,42,0.08)',
                        boxShadow: '0 30px 60px rgba(15,23,42,0.15)',
                        backdropFilter: 'blur(18px)',
                    },
                }}
            >
                {/* Header */}
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">Notifications</Typography>
                    <Box>
                        {unreadCount > 0 && (
                            <IconButton size="small" onClick={handleMarkAllRead} disabled={loading} title="Mark all as read">
                                <DoneAllIcon fontSize="small" />
                            </IconButton>
                        )}
                        <IconButton size="small" onClick={handleClose}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>

                <Divider />

                {/* Notifications List */}
                {loading && notifications.length === 0 ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress size={32} />
                    </Box>
                ) : notifications.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <NotificationsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                            No notifications
                        </Typography>
                    </Box>
                ) : (
                    <List sx={{ p: 0, maxHeight: 450, overflow: 'auto' }}>
                        {notifications.map((notification, index) => (
                            <React.Fragment key={notification._id}>
                                <ListItem
                                    disablePadding
                                    sx={{
                                        bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                                    }}
                                >
                                    <ListItemButton onClick={() => handleNotificationClick(notification)}>
                                        <Box sx={{ mr: 2 }}>
                                            {getNotificationIcon(notification.type)}
                                        </Box>
                                        <ListItemText
                                            primary={
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: notification.isRead ? 400 : 600 }}>
                                                        {notification.title}
                                                    </Typography>
                                                    {!notification.isRead && (
                                                        <Box
                                                            sx={{
                                                                width: 8,
                                                                height: 8,
                                                                borderRadius: '50%',
                                                                bgcolor: 'primary.main',
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                            }
                                            secondary={
                                                <>
                                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                                        {notification.message}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {formatTimestamp(notification.createdAt)}
                                                    </Typography>
                                                </>
                                            }
                                        />
                                    </ListItemButton>
                                </ListItem>
                                {index < notifications.length - 1 && <Divider />}
                            </React.Fragment>
                        ))}
                    </List>
                )}

                {/* Footer */}
                {notifications.length > 0 && (
                    <>
                        <Divider />
                        <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
                            <Button size="small" onClick={handleClearRead} disabled={loading}>
                                Clear Read
                            </Button>
                        </Box>
                    </>
                )}
            </Popover>
        </>
    );
};

export default NotificationPanel;
