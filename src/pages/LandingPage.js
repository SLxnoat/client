import React from 'react';
import {
    Box,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    Stack,
    Avatar,
    Chip,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    Inventory as InventoryIcon,
    Factory as FactoryIcon,
    TrendingUp as TrendingUpIcon,
    Security as SecurityIcon,
    Speed as SpeedIcon,
    CheckCircle,
    ArrowForward,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import ParticleBackground from '../components/animations/ParticleBackground';
import PageWrapper from '../components/layout/PageWrapper';

const LandingPage = () => {
    const navigate = useNavigate();

    const features = [
        {
            icon: <DashboardIcon sx={{ fontSize: 40 }} />,
            title: 'Real-time Dashboard',
            description: 'Monitor your entire operation at a glance with live metrics and analytics',
            color: '#667eea',
        },
        {
            icon: <InventoryIcon sx={{ fontSize: 40 }} />,
            title: 'Inventory Management',
            description: 'Track raw materials and finished goods with automated stock alerts',
            color: '#10b981',
        },
        {
            icon: <FactoryIcon sx={{ fontSize: 40 }} />,
            title: 'Production Tracking',
            description: 'Manage batches, monitor yield, and optimize production workflows',
            color: '#f59e0b',
        },
        {
            icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
            title: 'Sales & Reports',
            description: 'Generate invoices, track orders, and analyze performance trends',
            color: '#3b82f6',
        },
        {
            icon: <SecurityIcon sx={{ fontSize: 40 }} />,
            title: 'Role-Based Access',
            description: 'Secure user management with granular permissions and audit trails',
            color: '#ef4444',
        },
        {
            icon: <SpeedIcon sx={{ fontSize: 40 }} />,
            title: 'Fast & Efficient',
            description: 'Modern interface built for speed with smooth animations',
            color: '#8b5cf6',
        },
    ];

    const benefits = [
        'Reduce manual work by 80%',
        'Real-time inventory visibility',
        'Automated invoice generation',
        'Complete production traceability',
        'Multi-user collaboration',
        'Mobile-responsive design',
    ];

    const stats = [
        { value: '500+', label: 'Batches Processed' },
        { value: '99.9%', label: 'Uptime' },
        { value: '50+', label: 'Active Users' },
        { value: '₹10M+', label: 'Revenue Tracked' },
    ];

    return (
        <Box sx={{ position: 'relative', minHeight: '100vh' }}>
            <ParticleBackground />

            {/* Hero Section */}
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    position: 'relative',
                }}
            >
                <PageWrapper sx={{ py: { xs: 10, md: 12 } }}>
                    <Grid container spacing={6} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <Typography
                                variant="h2"
                                sx={{
                                    fontWeight: 800,
                                    color: 'white',
                                    mb: 2,
                                    textShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                    animation: 'fadeInUp 0.8s ease-out',
                                    '@keyframes fadeInUp': {
                                        from: {
                                            opacity: 0,
                                            transform: 'translateY(30px)',
                                        },
                                        to: {
                                            opacity: 1,
                                            transform: 'translateY(0)',
                                        },
                                    },
                                }}
                            >
                                KMG Rice Mill
                                <br />
                                ERP System
                            </Typography>
                            <Typography
                                variant="h5"
                                sx={{
                                    color: 'rgba(255,255,255,0.9)',
                                    mb: 4,
                                    fontWeight: 400,
                                    textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                    animation: 'fadeInUp 0.8s ease-out 0.2s backwards',
                                }}
                            >
                                Complete business management solution for rice mills.
                                From procurement to sales, manage everything in one place.
                            </Typography>
                            <Stack direction="row" spacing={2} sx={{ animation: 'fadeInUp 0.8s ease-out 0.4s backwards' }}>
                                <Button
                                    variant="contained"
                                    size="large"
                                    endIcon={<ArrowForward />}
                                    onClick={() => navigate('/login')}
                                    sx={{
                                        py: 1.5,
                                        px: 4,
                                        fontSize: '1.1rem',
                                        fontWeight: 600,
                                        background: 'white',
                                        color: '#667eea',
                                        boxShadow: '0 4px 20px rgba(255,255,255,0.3)',
                                        '&:hover': {
                                            background: 'rgba(255,255,255,0.95)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 6px 25px rgba(255,255,255,0.4)',
                                        },
                                    }}
                                >
                                    Get Started
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    onClick={() => navigate('/login')}
                                    sx={{
                                        py: 1.5,
                                        px: 4,
                                        fontSize: '1.1rem',
                                        fontWeight: 600,
                                        borderColor: 'white',
                                        color: 'white',
                                        borderWidth: 2,
                                        '&:hover': {
                                            borderColor: 'white',
                                            borderWidth: 2,
                                            background: 'rgba(255,255,255,0.1)',
                                            transform: 'translateY(-2px)',
                                        },
                                    }}
                                >
                                    Login
                                </Button>
                            </Stack>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Box
                                sx={{
                                    background: 'rgba(255,255,255,0.1)',
                                    backdropFilter: 'blur(20px)',
                                    borderRadius: 4,
                                    p: 3,
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    animation: 'fadeInUp 0.8s ease-out 0.6s backwards',
                                }}
                            >
                                <Typography variant="h6" sx={{ color: 'white', mb: 2, fontWeight: 600 }}>
                                    ✨ Key Benefits
                                </Typography>
                                <Stack spacing={1.5}>
                                    {benefits.map((benefit, index) => (
                                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                            <CheckCircle sx={{ color: '#10b981', fontSize: 24 }} />
                                            <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.05rem' }}>
                                                {benefit}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Stack>
                            </Box>
                        </Grid>
                    </Grid>
                </PageWrapper>
            </Box>

            {/* Stats Section */}
            <Box sx={{ bgcolor: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', py: 6 }}>
                <PageWrapper sx={{ py: 0 }}>
                    <Grid container spacing={4}>
                        {stats.map((stat, index) => (
                            <Grid item xs={6} md={3} key={index}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography
                                        variant="h3"
                                        sx={{
                                            fontWeight: 800,
                                            color: 'white',
                                            mb: 1,
                                            textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                        }}
                                    >
                                        {stat.value}
                                    </Typography>
                                    <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem' }}>
                                        {stat.label}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </PageWrapper>
            </Box>

            {/* Features Section */}
            <Box sx={{ py: 10, position: 'relative' }}>
                <PageWrapper sx={{ py: 0 }}>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 700,
                            color: 'white',
                            textAlign: 'center',
                            mb: 2,
                            textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                        }}
                    >
                        Powerful Features
                    </Typography>
                    <Typography
                        variant="h6"
                        sx={{
                            color: 'rgba(255,255,255,0.8)',
                            textAlign: 'center',
                            mb: 6,
                            fontWeight: 400,
                        }}
                    >
                        Everything you need to run your rice mill efficiently
                    </Typography>

                    <Grid container spacing={4}>
                        {features.map((feature, index) => (
                            <Grid item xs={12} sm={6} md={4} key={index}>
                                <Card
                                    sx={{
                                        height: '100%',
                                        background: 'rgba(255,255,255,0.95)',
                                        backdropFilter: 'blur(20px)',
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                            boxShadow: `0 12px 40px ${feature.color}44`,
                                        },
                                    }}
                                >
                                    <CardContent sx={{ p: 3 }}>
                                        <Avatar
                                            sx={{
                                                bgcolor: `${feature.color}22`,
                                                color: feature.color,
                                                width: 64,
                                                height: 64,
                                                mb: 2,
                                            }}
                                        >
                                            {feature.icon}
                                        </Avatar>
                                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5 }}>
                                            {feature.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {feature.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </PageWrapper>
            </Box>

            {/* CTA Section */}
            <Box
                sx={{
                    py: 8,
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <PageWrapper sx={{ py: 0 }}>
                    <Box sx={{ textAlign: 'center' }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 700,
                                color: 'white',
                                mb: 2,
                                textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                            }}
                        >
                            Ready to Transform Your Operations?
                        </Typography>
                        <Typography
                            variant="h6"
                            sx={{
                                color: 'rgba(255,255,255,0.8)',
                                mb: 4,
                                fontWeight: 400,
                            }}
                        >
                            Join modern rice mills using our ERP system
                        </Typography>
                        <Button
                            variant="contained"
                            size="large"
                            endIcon={<ArrowForward />}
                            onClick={() => navigate('/login')}
                            sx={{
                                py: 2,
                                px: 6,
                                fontSize: '1.2rem',
                                fontWeight: 600,
                                background: 'white',
                                color: '#667eea',
                                boxShadow: '0 4px 20px rgba(255,255,255,0.3)',
                                '&:hover': {
                                    background: 'rgba(255,255,255,0.95)',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 6px 25px rgba(255,255,255,0.4)',
                                },
                            }}
                        >
                            Start Free Trial
                        </Button>
                    </Box>
                </PageWrapper>
            </Box>

            {/* Footer */}
            <Box sx={{ py: 4, background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(10px)' }}>
                <PageWrapper sx={{ py: 0 }}>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center' }}>
                        © 2025 KMG Rice Mill ERP. All rights reserved.
                    </Typography>
                </PageWrapper>
            </Box>
        </Box>
    );
};

export default LandingPage;
