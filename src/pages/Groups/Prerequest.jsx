import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Alert, Box, Button, Container, Grid, MenuItem, Paper, TextField, Typography} from '@mui/material';
import {useAuth} from '../../context/AuthContext';
import preRegisterService from '../../services/preRegisterService';

const PreRequestForm = () => {
    const navigate = useNavigate();
    const {id} = useParams();
    const {user} = useAuth();

    const [form, setForm] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        mobileNumber: user?.mobileNumber || '',
        city: user?.unit?.city || '',
        amountOfPeople: 1,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            // Edit mode: load existing
            (async () => {
                try {
                    const data = await preRegisterService.getById(id);
                    setForm({
                        firstName: data.firstName || user?.firstName || '',
                        lastName: data.lastName || user?.lastName || '',
                        email: data.email || user?.email || '',
                        mobileNumber: data.mobileNumber || user?.mobileNumber || '',
                        city: data.city || user?.unit?.city || '',
                        amountOfPeople: data.amountOfPeople || 1,
                    });
                } catch (e) {
                    setError(e || 'Fehler beim Laden der Voranmeldung');
                }
            })();
        }
    }, [id, user]);

    const handleChange = (e) => {
        const {name, value} = e.target;
        setForm(prev => ({...prev, [name]: name === 'amountOfPeople' ? parseInt(value || '0', 10) : value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (id) {
                await preRegisterService.update(id, form);
            } else {
                await preRegisterService.create(form);
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err || 'Fehler beim Speichern');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="prerequest-page">
            <Container maxWidth="sm">
                <Paper sx={{p: 3, mt: 4}}>
                    <Typography variant="h5" gutterBottom>
                        {id ? 'Voranmeldung bearbeiten' : 'Neue Voranmeldung'}
                    </Typography>

                    {error && <Alert severity="error" sx={{mb: 2}}>{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Vorname" name="firstName" value={form.firstName} onChange={handleChange} fullWidth required/>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Nachname" name="lastName" value={form.lastName} onChange={handleChange} fullWidth required/>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Email" name="email" value={form.email} onChange={handleChange} fullWidth required type="email"/>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Handynummer" name="mobileNumber" value={form.mobileNumber} onChange={handleChange} fullWidth required/>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Stadt/Einheit" name="city" value={form.city} onChange={handleChange} fullWidth required/>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Anzahl der Teilnehmer"
                                    name="amountOfPeople"
                                    value={form.amountOfPeople}
                                    onChange={handleChange}
                                    fullWidth
                                    required
                                    select
                                >
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                        <MenuItem key={n} value={n}>{n}</MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} sx={{textAlign: 'right'}}>
                                <Button variant="outlined" onClick={() => navigate('/dashboard')} sx={{mr: 1}}>Abbrechen</Button>
                                <Button type="submit" variant="contained" disabled={loading}>{id ? 'Speichern' : 'Erstellen'}</Button>
                            </Grid>
                        </Grid>
                    </Box>
                </Paper>
            </Container>
        </div>
    );
};

export default PreRequestForm;
