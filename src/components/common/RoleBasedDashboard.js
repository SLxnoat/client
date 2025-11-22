import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import AdminDashboard from '../../pages/AdminDashboard';
import ManagerDashboard from '../../pages/ManagerDashboard';
import StaffDashboard from '../../pages/StaffDashboard';
import { Box, CircularProgress } from '@mui/material';

const RoleBasedDashboard = () => {
    const { user } = useAuth();

    if (!user) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    // Route to appropriate dashboard based on role
    switch (user.role?.toLowerCase()) {
        case 'admin':
            return <AdminDashboard />;
        case 'manager':
            return <ManagerDashboard />;
        case 'staff':
            return <StaffDashboard />;
        default:
            return <AdminDashboard />; // Default to admin view
    }
};

export default RoleBasedDashboard;
