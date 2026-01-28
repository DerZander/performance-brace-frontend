import React, {useEffect, useState} from 'react';
import {Alert, Box, Button, Card, CardContent, Container, Grid, Paper, Typography} from '@mui/material';
import {useNavigate} from 'react-router-dom';
import preRegisterService from '../../services/preRegisterService';
import '../../assets/styles/pages/PreRegisters.scss';

const PreRegisters = () => {
    const navigate = useNavigate();
    const [preRegisters, setPreRegisters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadPreRegisters();
    }, []);

    const loadPreRegisters = async () => {
        try {
            setLoading(true);
            const data = await preRegisterService.getAll();
            setPreRegisters(data);
        } catch (err) {
            setError(err || 'Fehler beim Laden');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pre-registers-page">
            <Container maxWidth="lg">
                <Box className="page-header" sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <Typography variant="h4">Voranmeldungen</Typography>
                    <Button variant="contained" onClick={() => navigate('/groups/prerequest')}>Neue Voranmeldung</Button>
                </Box>

                {error && <Alert severity="error" sx={{mt: 2}}>{error}</Alert>}

                <Paper sx={{mt: 3, p: 2}}>
                    {loading ? (
                        <Typography>Lade Voranmeldungen...</Typography>
                    ) : preRegisters.length === 0 ? (
                        <Typography>Keine Voranmeldungen vorhanden</Typography>
                    ) : (
                        <Grid container spacing={2}>
                            {preRegisters.map((pr) => (
                                <Grid item xs={12} md={6} key={pr.id}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="h6">{pr.firstName} {pr.lastName}</Typography>
                                            <Typography variant="body2">Email: {pr.email}</Typography>
                                            <Typography variant="body2">Mobil: {pr.mobileNumber}</Typography>
                                            <Typography variant="body2">Stadt: {pr.city}</Typography>
                                            <Typography variant="body2">Teilnehmer: {pr.amountOfPeople}</Typography>
                                            <Box sx={{mt: 1}}>
                                                <Button size="small" onClick={() => navigate(`/preregisters/${pr.id}`)}>Details</Button>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Paper>
            </Container>
        </div>
    );
};

export default PreRegisters;
