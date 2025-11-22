import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
} from '@mui/material';
import { activityLogsAPI } from '../services/apiClient';

const ActivityLogs = () => {
    const [logs, setLogs] = useState([]);
    const [filter, setFilter] = useState({ module: '', action: '' });

    useEffect(() => {
        fetchLogs();
    }, [filter]);

    const fetchLogs = async () => {
        try {
            const response = await activityLogsAPI.getActivityLogs(filter);
            setLogs(response.data.logs || []);
        } catch (error) {
            console.error('Error fetching logs:', error);
        }
    };

    const getActionColor = (action) => {
        const colors = {
            CREATE: 'success',
            UPDATE: 'info',
            DELETE: 'error',
            LOGIN: 'primary',
            LOGOUT: 'default',
        };
        return colors[action] || 'default';
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Activity Logs
            </Typography>

            {/* Filters */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>Module</InputLabel>
                                <Select
                                    value={filter.module}
                                    onChange={(e) => setFilter({ ...filter, module: e.target.value })}
                                    label="Module"
                                >
                                    <MenuItem value="">All</MenuItem>
                                    <MenuItem value="USERS">Users</MenuItem>
                                    <MenuItem value="INVENTORY">Inventory</MenuItem>
                                    <MenuItem value="PRODUCTION">Production</MenuItem>
                                    <MenuItem value="SALES">Sales</MenuItem>
                                    <MenuItem value="CUSTOMERS">Customers</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>Action</InputLabel>
                                <Select
                                    value={filter.action}
                                    onChange={(e) => setFilter({ ...filter, action: e.target.value })}
                                    label="Action"
                                >
                                    <MenuItem value="">All</MenuItem>
                                    <MenuItem value="CREATE">Create</MenuItem>
                                    <MenuItem value="UPDATE">Update</MenuItem>
                                    <MenuItem value="DELETE">Delete</MenuItem>
                                    <MenuItem value="LOGIN">Login</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Logs Table */}
            <Card>
                <CardContent>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Time</TableCell>
                                    <TableCell>User</TableCell>
                                    <TableCell>Module</TableCell>
                                    <TableCell>Action</TableCell>
                                    <TableCell>Description</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {logs.map((log) => (
                                    <TableRow key={log._id}>
                                        <TableCell>
                                            {new Date(log.createdAt).toLocaleString()}
                                        </TableCell>
                                        <TableCell>{log.userName}</TableCell>
                                        <TableCell>
                                            <Chip label={log.module} size="small" />
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={log.action} color={getActionColor(log.action)} size="small" />
                                        </TableCell>
                                        <TableCell>{log.description}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
};

export default ActivityLogs;
