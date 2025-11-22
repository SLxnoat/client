import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    Tab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Grid,
    Avatar,
} from '@mui/material';
import { Add, Build, Construction } from '@mui/icons-material';
import { maintenanceAPI } from '../services/apiClient';

const Maintenance = () => {
    const [tabValue, setTabValue] = useState(0);
    const [machines, setMachines] = useState([]);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({});
    const [dialogOpen, setDialogOpen] = useState(false);
    const [logDialogOpen, setLogDialogOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        machineId: '',
        status: 'operational',
    });
    const [logData, setLogData] = useState({
        machine: '',
        type: 'routine',
        description: '',
        cost: 0,
        date: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        fetchMachines();
        fetchLogs();
        fetchStats();
    }, []);

    const fetchMachines = async () => {
        try {
            const response = await maintenanceAPI.getMachines();
            setMachines(response.data.machines || []);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const fetchLogs = async () => {
        try {
            const response = await maintenanceAPI.getMaintenanceLogs();
            setLogs(response.data.logs || []);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await maintenanceAPI.getMachineStats();
            setStats(response.data.stats || {});
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleSubmitMachine = async () => {
        try {
            await maintenanceAPI.createMachine(formData);
            setDialogOpen(false);
            fetchMachines();
            fetchStats();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleSubmitLog = async () => {
        try {
            await maintenanceAPI.createMaintenanceLog(logData);
            setLogDialogOpen(false);
            fetchLogs();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                Maintenance Management
            </Typography>

            {/* Stats */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: '#3b82f6' }}>
                                    <Build />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5">{stats.totalMachines || 0}</Typography>
                                    <Typography variant="body2" color="text.secondary">Total Machines</Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: '#10b981' }}>
                                    <Construction />
                                </Avatar>
                                <Box>
                                    <Typography variant="h5">{stats.activeMachines || 0}</Typography>
                                    <Typography variant="body2" color="text.secondary">Active Machines</Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Card>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                    <Tab label="Machines" />
                    <Tab label="Maintenance Logs" />
                </Tabs>

                <CardContent>
                    {tabValue === 0 && (
                        <>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="h6">Machines</Typography>
                                <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
                                    Add Machine
                                </Button>
                            </Box>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Machine ID</TableCell>
                                            <TableCell>Name</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell>Last Maintenance</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {machines.map((machine) => (
                                            <TableRow key={machine._id}>
                                                <TableCell>{machine.machineId}</TableCell>
                                                <TableCell>{machine.name}</TableCell>
                                                <TableCell>{machine.status}</TableCell>
                                                <TableCell>
                                                    {machine.lastMaintenance
                                                        ? new Date(machine.lastMaintenance).toLocaleDateString()
                                                        : 'N/A'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}

                    {tabValue === 1 && (
                        <>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="h6">Maintenance Logs</Typography>
                                <Button variant="contained" startIcon={<Add />} onClick={() => setLogDialogOpen(true)}>
                                    Add Log
                                </Button>
                            </Box>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Date</TableCell>
                                            <TableCell>Machine</TableCell>
                                            <TableCell>Type</TableCell>
                                            <TableCell>Description</TableCell>
                                            <TableCell>Cost</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {logs.map((log) => (
                                            <TableRow key={log._id}>
                                                <TableCell>{new Date(log.date).toLocaleDateString()}</TableCell>
                                                <TableCell>{log.machine?.name || 'N/A'}</TableCell>
                                                <TableCell>{log.type}</TableCell>
                                                <TableCell>{log.description}</TableCell>
                                                <TableCell>₹{log.cost?.toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Machine Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
                <DialogTitle>Add Machine</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Machine ID"
                            value={formData.machineId}
                            onChange={(e) => setFormData({ ...formData, machineId: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            select
                            label="Status"
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="operational">Operational</MenuItem>
                            <MenuItem value="under_maintenance">Under Maintenance</MenuItem>
                            <MenuItem value="out_of_order">Out of Order</MenuItem>
                        </TextField>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmitMachine} variant="contained">Create</Button>
                </DialogActions>
            </Dialog>

            {/* Log Dialog */}
            <Dialog open={logDialogOpen} onClose={() => setLogDialogOpen(false)}>
                <DialogTitle>Add Maintenance Log</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            select
                            label="Machine"
                            value={logData.machine}
                            onChange={(e) => setLogData({ ...logData, machine: e.target.value })}
                            fullWidth
                        >
                            {machines.map((m) => (
                                <MenuItem key={m._id} value={m._id}>{m.name}</MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Type"
                            value={logData.type}
                            onChange={(e) => setLogData({ ...logData, type: e.target.value })}
                            fullWidth
                        >
                            <MenuItem value="routine">Routine</MenuItem>
                            <MenuItem value="repair">Repair</MenuItem>
                            <MenuItem value="emergency">Emergency</MenuItem>
                        </TextField>
                        <TextField
                            label="Description"
                            value={logData.description}
                            onChange={(e) => setLogData({ ...logData, description: e.target.value })}
                            multiline
                            rows={3}
                            fullWidth
                        />
                        <TextField
                            label="Cost"
                            type="number"
                            value={logData.cost}
                            onChange={(e) => setLogData({ ...logData, cost: Number(e.target.value) })}
                            fullWidth
                        />
                        <TextField
                            label="Date"
                            type="date"
                            value={logData.date}
                            onChange={(e) => setLogData({ ...logData, date: e.target.value })}
                            fullWidth
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setLogDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmitLog} variant="contained">Create</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Maintenance;
