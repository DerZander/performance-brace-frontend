import React, {useEffect, useState} from 'react';
import {Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import siteSettingsService from '../../../services/siteSettingsService';

const AdminSiteSettings = () => {
    const [settings, setSettings] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({preRegistrationStartDate: '', preRegistrationEndDate: '', registrationStartDate: '', registrationEndDate: '', eventDate: ''});

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        try {
            const data = await siteSettingsService.getAll();
            setSettings(data || []);
        } catch (e) {
            console.error(e);
        }
    };

    const handleOpenCreate = () => {
        setEditing(null);
        setForm({preRegistrationStartDate: '', preRegistrationEndDate: '', registrationStartDate: '', registrationEndDate: '', eventDate: ''});
        setOpen(true);
    };

    const handleOpenEdit = (item) => {
        setEditing(item);
        setForm({
            preRegistrationStartDate: item.preRegistrationStartDate || '',
            preRegistrationEndDate: item.preRegistrationEndDate || '',
            registrationStartDate: item.registrationStartDate || '',
            registrationEndDate: item.registrationEndDate || '',
            eventDate: item.eventDate || ''
        });
        setOpen(true);
    };

    const handleSave = async () => {
        try {
            if (editing) {
                await siteSettingsService.update(editing.id, form);
            } else {
                await siteSettingsService.create(form);
            }
            setOpen(false);
            load();
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Wirklich löschen?')) return;
        try {
            await siteSettingsService.delete(id);
            load();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Box p={2}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h5">Site Settings verwalten</Typography>
                <Button variant="contained" startIcon={<AddIcon/>} onClick={handleOpenCreate}>Neu</Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>preRegistrationStartDate</TableCell>
                            <TableCell>preRegistrationEndDate</TableCell>
                            <TableCell>registrationStartDate</TableCell>
                            <TableCell>registrationEndDate</TableCell>
                            <TableCell>eventDate</TableCell>
                            <TableCell>Aktionen</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {settings.map((s) => (
                            <TableRow key={s.id}>
                                <TableCell>{s.id}</TableCell>
                                <TableCell>{s.preRegistrationStartDate}</TableCell>
                                <TableCell>{s.preRegistrationEndDate}</TableCell>
                                <TableCell>{s.registrationStartDate}</TableCell>
                                <TableCell>{s.registrationEndDate}</TableCell>
                                <TableCell>{s.eventDate}</TableCell>
                                <TableCell>
                                    <IconButton onClick={() => handleOpenEdit(s)}><EditIcon/></IconButton>
                                    <IconButton onClick={() => handleDelete(s.id)}><DeleteIcon/></IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
                <DialogTitle>{editing ? 'Settings bearbeiten' : 'Settings erstellen'}</DialogTitle>
                <DialogContent>
                    <Box display="flex" flexDirection="column" gap={2} mt={1}>
                        <TextField label="preRegistrationStartDate" fullWidth value={form.preRegistrationStartDate} onChange={e => setForm({...form, preRegistrationStartDate: e.target.value})}/>
                        <TextField label="preRegistrationEndDate" fullWidth value={form.preRegistrationEndDate} onChange={e => setForm({...form, preRegistrationEndDate: e.target.value})}/>
                        <TextField label="registrationStartDate" fullWidth value={form.registrationStartDate} onChange={e => setForm({...form, registrationStartDate: e.target.value})}/>
                        <TextField label="registrationEndDate" fullWidth value={form.registrationEndDate} onChange={e => setForm({...form, registrationEndDate: e.target.value})}/>
                        <TextField label="eventDate" fullWidth value={form.eventDate} onChange={e => setForm({...form, eventDate: e.target.value})}/>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Abbrechen</Button>
                    <Button variant="contained" onClick={handleSave}>Speichern</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminSiteSettings;
