import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Alert, Box, Button, Container, Paper, TextField, Typography} from '@mui/material';
import {ArrowBack, Save} from '@mui/icons-material';
import {useAuth} from '../../context/AuthContext';
import preRegisterService from '../../services/preRegisterService';
import '../../assets/styles/pages/PreRegister.scss';

const PreRegister = () => {
    const navigate = useNavigate();
    const {id} = useParams();
    const {user} = useAuth();

    const getInitialForm = (user) => ({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        mobileNumber: user?.mobileNumber || '',
        city: user?.unit?.city || '',
        amountOfPeople: 1,
    });

    const [formData, setFormData] = useState(getInitialForm(user));
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Wenn sich der eingeloggte User ändert, setze die Default-Werte (nur beim Erstellen)
        setFormData(prev => ({
            ...prev,
            firstName: user?.firstName || prev.firstName,
            lastName: user?.lastName || prev.lastName,
            email: user?.email || prev.email,
            mobileNumber: user?.mobileNumber || prev.mobileNumber,
            city: prev.city || user?.unit?.city || '',
        }));
    }, [user]);

    useEffect(() => {
        if (id) {
            // Edit mode: load existing
            (async () => {
                try {
                    setLoading(true);
                    const data = await preRegisterService.getById(id);
                    setFormData({
                        firstName: data.firstName || user?.firstName || '',
                        lastName: data.lastName || user?.lastName || '',
                        email: data.email || user?.email || '',
                        mobileNumber: data.mobileNumber || user?.mobileNumber || '',
                        city: data.city || user?.unit?.city || '',
                        amountOfPeople: data.amountOfPeople || 1,
                    });
                } catch (e) {
                    setError(e || 'Fehler beim Laden der Voranmeldung');
                } finally {
                    setLoading(false);
                }
            })();
        }
    }, [id, user]);

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Einfache Validierung
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.mobileNumber) {
            setError('Bitte fülle alle Pflichtfelder aus (Vorname, Nachname, Email, Telefonnummer).');
            return;
        }

        const payload = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            mobileNumber: formData.mobileNumber,
            city: formData.city || null,
            amountOfPeople: formData.amountOfPeople ? parseInt(formData.amountOfPeople, 10) : null,
        };

        try {
            setLoading(true);
            if (id) {
                await preRegisterService.update(id, payload);
                setSuccess('Voranmeldung erfolgreich aktualisiert.');
            } else {
                await preRegisterService.create(payload);
                setSuccess('Voranmeldung erfolgreich erstellt.');
                // Nach Erfolg: setze zurück auf Benutzer-Defaults
                setFormData(getInitialForm(user));
            }
            // Nach kurzer Verzögerung zurück zum Dashboard
            setTimeout(() => navigate('/dashboard'), 700);
        } catch (err) {
            setError(err || 'Fehler beim Speichern der Voranmeldung');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pre-register-page">
            <Container maxWidth="sm">
                <Box className="page-header">
                    <Button startIcon={<ArrowBack/>} onClick={() => navigate('/dashboard')} className="back-button">
                        Zurück
                    </Button>
                    <Typography variant="h1">{id ? 'Voranmeldung bearbeiten' : 'Voranmeldung erstellen'}</Typography>
                </Box>

                {error && <Alert severity="error" className="alert-box">{error}</Alert>}
                {success && <Alert severity="success" className="alert-box">{success}</Alert>}

                <form onSubmit={handleSubmit}>
                    <Paper className="form-paper">
                        <Typography variant="h5" className="section-title">Kontaktdaten</Typography>

                        <TextField
                            fullWidth
                            label="Vorname"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            margin="normal"
                            required
                        />

                        <TextField
                            fullWidth
                            label="Nachname"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            margin="normal"
                            required
                        />

                        <TextField
                            fullWidth
                            label="E-Mail"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            margin="normal"
                            required
                        />

                        <TextField
                            fullWidth
                            label="Telefon / Mobil"
                            name="mobileNumber"
                            value={formData.mobileNumber}
                            onChange={handleChange}
                            margin="normal"
                            required
                        />

                        <TextField
                            fullWidth
                            label="Stadt / Einheit"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            label="Anzahl der Teilnehmer"
                            name="amountOfPeople"
                            type="number"
                            value={formData.amountOfPeople}
                            onChange={handleChange}
                            margin="normal"
                            inputProps={{min: 1}}
                        />

                        <Box className="form-actions">
                            <Button variant="outlined" onClick={() => navigate('/dashboard')}>Abbrechen</Button>
                            <Button type="submit" variant="contained" color="primary" startIcon={<Save/>} disabled={loading}>
                                {id ? 'Speichern' : 'Voranmeldung erstellen'}
                            </Button>
                        </Box>
                    </Paper>
                </form>
            </Container>
        </div>
    );
};

export default PreRegister;
