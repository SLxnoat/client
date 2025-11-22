import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Avatar,
  Chip,
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import {
  BarChart,
  TrendingUp,
  People,
  RiceBowl,
  Business,
  AccountBalance,
} from '@mui/icons-material';
import PageWrapper from '../layout/PageWrapper';

const Dashboard = () => {
  const { user } = useAuth();

  // Mock data for dashboard cards
  const dashboardCards = [
    {
      title: 'Today\'s Production',
      value: '1,245 kg',
      icon: <RiceBowl fontSize="large" color="primary" />,
      change: '+12%',
      trend: 'up',
    },
    {
      title: 'Rice Stock',
      value: '45,678 kg',
      icon: <BarChart fontSize="large" color="secondary" />,
      change: '+8%',
      trend: 'up',
    },
    {
      title: 'Monthly Revenue',
      value: 'Rs. 2,345,678',
      icon: <TrendingUp fontSize="large" color="success" />,
      change: '+15%',
      trend: 'up',
    },
    {
      title: 'Active Users',
      value: '42',
      icon: <People fontSize="large" color="info" />,
      change: '+5%',
      trend: 'up',
    },
    {
      title: 'Net Profit',
      value: 'Rs. 456,789',
      icon: <Business fontSize="large" color="warning" />,
      change: '+23%',
      trend: 'up',
    },
    {
      title: 'Cash Flow',
      value: 'Rs. 1,234,567',
      icon: <AccountBalance fontSize="large" color="error" />,
      change: '+18%',
      trend: 'up',
    },
  ];

  return (
    <PageWrapper sx={{ py: 0 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome to Rice-Mill Management System
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Hello, {user?.name || 'User'} - {user?.email || 'Guest'}
        </Typography>

        {/* User Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
          <Avatar
            sx={{
              width: 50,
              height: 50,
              bgcolor: 'primary.main',
              mr: 2
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
          <Box>
            <Typography variant="h6">
              {user?.name || 'Not logged in'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Chip
                label={user?.role?.toUpperCase() || 'GUEST'}
                color="secondary"
                size="small"
              />
              <Chip
                label={user?.status?.toUpperCase() || 'UNKNOWN'}
                color={user?.status === 'active' ? 'success' : 'error'}
                size="small"
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Dashboard Cards Grid - Using Box instead of deprecated Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
            md: '1fr 1fr 1fr'
          },
          gap: 3,
          mb: 3
        }}
      >
        {dashboardCards.map((card, index) => (
          <Card
            key={index}
            sx={{
              height: '100%',
              '&:hover': {
                boxShadow: 6,
                transform: 'translateY(-4px)',
                transition: 'all 0.3s ease',
              },
            }}
          >
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h6" gutterBottom>
                    {card.title}
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      color: 'primary.main',
                      fontWeight: 'bold',
                      mb: 1
                    }}
                  >
                    {card.value}
                  </Typography>
                  <Box display="flex" alignItems="center">
                    <Chip
                      label={card.change}
                      size="small"
                      color={card.trend === 'up' ? 'success' : 'error'}
                      variant="outlined"
                    />
                  </Box>
                </Box>
                <Box>{card.icon}</Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    </PageWrapper>
  );
};

export default Dashboard;
