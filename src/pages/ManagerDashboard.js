import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    LinearProgress,
    Chip,
    Avatar,
    List,
    ListItem,
    ListItemText,
    Button,
    Stack,
} from '@mui/material';
import {
    Factory,
    ShoppingCart,
    TrendingUp,
    Assignment,
    CheckCircle,
    Schedule,
} from '@mui/icons-material';

const ManagerDashboard = () => {
    const [loading, setLoading] = useState(false);

    const departmentStats = [
        {
            title: 'Production Output',
            value: '2,450 kg',
            icon: <Factory />,
            color: '#667eea',
            progress: 85,
        },
        {
            title: 'Sales Target',
            value: '₹4.5L / ₹5L',
            icon: <ShoppingCart />,
            color: '#10b981',
            progress: 90,
        },
        {
            title: 'Team Performance',
            value: '92%',
            icon: <TrendingUp />,
            color: '#f59e0b',
            progress: 92,
        },
    ];

    const pendingApprovals = [
        { title: 'Purchase Order #PO-034', amount: '₹45,000', status: 'pending' },
        { title: 'Production Batch #BTH-045', amount: '500 kg', status: 'review' },
        { title: 'Expense Report - January', amount: '₹28,500', status: 'pending' },
    ];

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    Manager Dashboard
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Department overview and team management
                </Typography>
            </Box>

            {/* Department Stats */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {departmentStats.map((stat, index) => (
                    <Grid item xs={12} md={4} key={index}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <Avatar sx={{ bgcolor: stat.color, mr: 2 }}>
                                        {stat.icon}
                                    </Avatar>
                                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                                        {stat.value}
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    {stat.title}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LinearProgress
                                        variant="determinate"
                                        value={stat.progress}
                                        sx={{
                                            flex: 1,
                                            height: 8,
                                            borderRadius: 4,
                                            bgcolor: `${stat.color}22`,
                                            '& .MuiLinearProgress-bar': {
                                                bgcolor: stat.color,
                                            },
                                        }}
                                    />
                                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                        {stat.progress}%
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Pending Approvals */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Pending Approvals
                            </Typography>
                            <List>
                                {pendingApprovals.map((item, index) => (
                                    <ListItem
                                        key={index}
                                        sx={{
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            borderRadius: 2,
                                            mb: 1,
                                        }}
                                        secondaryAction={
                                            <Stack direction="row" spacing={1}>
                                                <Button size="small" color="error">
                                                    Reject
                                                </Button>
                                                <Button size="small" variant="contained">
                                                    Approve
                                                </Button>
                                            </Stack>
                                        }
                                    >
                                        <ListItemText
                                            primary={item.title}
                                            secondary={item.amount}
                                            primaryTypographyProps={{ fontWeight: 500 }}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Team Tasks */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Team Tasks
                            </Typography>
                            <Stack spacing={2}>
                                <Box sx={{ p: 2, bgcolor: '#10b98111', borderRadius: 2, borderLeft: '4px solid #10b981' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <CheckCircle sx={{ color: '#10b981', fontSize: 20 }} />
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Quality Check Completed
                                        </Typography>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary">
                                        Batch #BTH-044 - 3 tasks done
                                    </Typography>
                                </Box>

                                <Box sx={{ p: 2, bgcolor: '#f59e0b11', borderRadius: 2, borderLeft: '4px solid #f59e0b' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <Schedule sx={{ color: '#f59e0b', fontSize: 20 }} />
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Inventory Audit Pending
                                        </Typography>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary">
                                        Due today - 2 items remaining
                                    </Typography>
                                </Box>

                                <Box sx={{ p: 2, bgcolor: '#667eea11', borderRadius: 2, borderLeft: '4px solid #667eea' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <Assignment sx={{ color: '#667eea', fontSize: 20 }} />
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Monthly Report Review
                                        </Typography>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary">
                                        Scheduled for tomorrow
                                    </Typography>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ManagerDashboard;
