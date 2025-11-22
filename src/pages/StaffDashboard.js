import React from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Avatar,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Chip,
    LinearProgress,
    Button,
    Divider,
} from '@mui/material';
import {
    Assignment,
    Schedule,
    CheckCircle,
    TrendingUp,
    Notifications,
    AttachMoney,
} from '@mui/icons-material';

const StaffDashboard = () => {
    const myTasks = [
        { title: 'Mark today\'s attendance', status: 'pending', priority: 'high' },
        { title: 'Complete quality check for Batch #044', status: 'in-progress', priority: 'medium' },
        { title: 'Update inventory count', status: 'pending', priority: 'low' },
    ];

    const myStats = [
        { label: 'Tasks Completed', value: '24', color: '#10b981', icon: <CheckCircle /> },
        { label: 'Hours Worked', value: '156', color: '#3b82f6', icon: <Schedule /> },
        { label: 'This Month Salary', value: '₹28,000', color: '#f59e0b', icon: <AttachMoney /> },
    ];

    const recentUpdates = [
        { text: 'New batch assigned: BTH-045', time: '10 min ago' },
        { text: 'Payslip for January generated', time: '2 hours ago' },
        { text: 'Team meeting scheduled tomorrow', time: '1 day ago' },
    ];

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return '#ef4444';
            case 'medium': return '#f59e0b';
            case 'low': return '#10b981';
            default: return '#6b7280';
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    My Workspace
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Your daily tasks and performance
                </Typography>
            </Box>

            {/* Personal Stats */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {myStats.map((stat, index) => (
                    <Grid item xs={12} md={4} key={index}>
                        <Card
                            sx={{
                                background: `linear-gradient(135deg, ${stat.color}11 0%, ${stat.color}22 100%)`,
                                border: `1px solid ${stat.color}33`,
                            }}
                        >
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar sx={{ bgcolor: stat.color }}>
                                        {stat.icon}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                            {stat.value}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {stat.label}
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={3}>
                {/* My Tasks */}
                <Grid item xs={12} md={8}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                My Tasks
                            </Typography>
                            <List>
                                {myTasks.map((task, index) => (
                                    <ListItem
                                        key={index}
                                        sx={{
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            borderRadius: 2,
                                            mb: 2,
                                            bgcolor: 'background.paper',
                                        }}
                                    >
                                        <ListItemIcon>
                                            <Assignment color="primary" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={task.title}
                                            secondary={
                                                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                                    <Chip
                                                        label={task.status}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: task.status === 'pending' ? '#f5f5f5' : '#667eea22',
                                                            color: task.status === 'pending' ? '#666' : '#667eea',
                                                            fontWeight: 500,
                                                        }}
                                                    />
                                                    <Chip
                                                        label={task.priority}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: `${getPriorityColor(task.priority)}22`,
                                                            color: getPriorityColor(task.priority),
                                                            fontWeight: 500,
                                                        }}
                                                    />
                                                </Box>
                                            }
                                        />
                                        <Button variant="outlined" size="small">
                                            {task.status === 'pending' ? 'Start' : 'Continue'}
                                        </Button>
                                    </ListItem>
                                ))}
                            </List>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Updates */}
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <Notifications color="primary" />
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Recent Updates
                                </Typography>
                            </Box>
                            <List dense>
                                {recentUpdates.map((update, index) => (
                                    <React.Fragment key={index}>
                                        <ListItem sx={{ px: 0 }}>
                                            <ListItemText
                                                primary={update.text}
                                                secondary={update.time}
                                                primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                                secondaryTypographyProps={{ variant: 'caption' }}
                                            />
                                        </ListItem>
                                        {index < recentUpdates.length - 1 && <Divider />}
                                    </React.Fragment>
                                ))}
                            </List>
                        </CardContent>
                    </Card>

                    {/* Performance Overview */}
                    <Card sx={{ mt: 2 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <TrendingUp color="success" />
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    This Month
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    Task Completion Rate
                                </Typography>
                                <LinearProgress
                                    variant="determinate"
                                    value={88}
                                    sx={{
                                        height: 8,
                                        borderRadius: 4,
                                        bgcolor: '#10b98122',
                                        '& .MuiLinearProgress-bar': {
                                            bgcolor: '#10b981',
                                        },
                                    }}
                                />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#10b981' }}>
                                    88% (24/27 tasks)
                                </Typography>
                            </Box>
                            <Divider sx={{ my: 2 }} />
                            <Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    Attendance Rate
                                </Typography>
                                <LinearProgress
                                    variant="determinate"
                                    value={95}
                                    sx={{
                                        height: 8,
                                        borderRadius: 4,
                                        bgcolor: '#3b82f622',
                                        '& .MuiLinearProgress-bar': {
                                            bgcolor: '#3b82f6',
                                        },
                                    }}
                                />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#3b82f6' }}>
                                    95% (19/20 days)
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default StaffDashboard;
