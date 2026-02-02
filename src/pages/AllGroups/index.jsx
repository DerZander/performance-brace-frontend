import React, {useEffect, useState} from 'react';
import {useAuth} from '../../context/AuthContext';
import {useNavigate} from 'react-router-dom';
import groupService from '../../services/groupService';
import exportService from '../../services/exportService';
import preRegisterService from '../../services/preRegisterService';
import {Alert, Box, Button, Card, CardActions, CardContent, Chip, CircularProgress, Container, Grid, IconButton, Tooltip, Typography,} from '@mui/material';
import {Delete as DeleteIcon, Download as DownloadIcon, FileDownload as FileDownloadIcon, Group as GroupIcon, Person as PersonIcon, Visibility as VisibilityIcon,} from '@mui/icons-material';
import './AllGroups.scss';

const AllGroups = () => {
    const {canManageAll} = useAuth();
    const navigate = useNavigate();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [exporting, setExporting] = useState(false);
    const [exportingGroupId, setExportingGroupId] = useState(null);
    const [preRegisters, setPreRegisters] = useState([]);
    const [preLoading, setPreLoading] = useState(false);

    useEffect(() => {
        if (!canManageAll()) {
            navigate('/dashboard');
            return;
        }
        loadGroups();
        loadPreRegisters();
    }, [canManageAll, navigate]);

    const loadGroups = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await groupService.getAllGroupsForAdmins();
            setGroups(data);
        } catch (err) {
            setError('Fehler beim Laden der Gruppen: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const loadPreRegisters = async () => {
        try {
            setPreLoading(true);
            const data = await preRegisterService.getAll();
            setPreRegisters(data);
        } catch (err) {
            // ignore for now
        } finally {
            setPreLoading(false);
        }
    };

    const handleExportAll = async () => {
        try {
            setExporting(true);
            setError('');
            await exportService.exportAllGroups();
        } catch (err) {
            setError('Fehler beim Excel-Export: ' + (err.response?.data?.message || err.message));
        } finally {
            setExporting(false);
        }
    };

    const handleExportPreRegisters = async () => {
        try {
            setExporting(true);
            await exportService.exportPreRegisters();
        } catch (err) {
            setError('Fehler beim Export der Voranmeldungen: ' + (err.response?.data?.message || err.message));
        } finally {
            setExporting(false);
        }
    };

    const handleExportSingle = async (groupId) => {
        try {
            setExportingGroupId(groupId);
            setError('');
            await exportService.exportSingleGroup(groupId);
        } catch (err) {
            setError('Fehler beim Excel-Export: ' + (err.response?.data?.message || err.message));
        } finally {
            setExportingGroupId(null);
        }
    };

    const handleDeleteGroup = async (groupId, groupName) => {
        if (!window.confirm(`Möchten Sie die Gruppe "${groupName}" wirklich löschen?`)) {
            return;
        }

        try {
            await groupService.deleteGroup(groupId);
            setGroups(groups.filter((g) => g.id !== groupId));
        } catch (err) {
            setError('Fehler beim Löschen: ' + (err.response?.data?.message || err.message));
        }
    };

    const getTotalMembers = () => {
        return groups.reduce((sum, group) => sum + group.members.length, 0);
    };

    const getTotalPreRegisterParticipants = () => {
        return preRegisters.reduce((sum, pr) => sum + (pr.amountOfPeople || 0), 0);
    };

    if (!canManageAll()) {
        return null;
    }

    return (
        <Container maxWidth="xl" className="all-groups-page">
            <Box className="page-header">
                <Box>
                    <Typography variant="h3" component="h1" gutterBottom className="page-title">
                        <GroupIcon sx={{fontSize: 40, mr: 2, verticalAlign: 'middle'}}/>
                        Alle Gruppen
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        Übersicht aller Gruppen im System
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="success"
                    size="large"
                    startIcon={exporting ? <CircularProgress size={20} color="inherit"/> : <FileDownloadIcon/>}
                    onClick={handleExportAll}
                    disabled={exporting || groups.length === 0}
                    sx={{minWidth: 200}}
                >
                    {exporting ? 'Wird exportiert...' : 'Alle als Excel exportieren'}
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{mb: 3}} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            <Box className="statistics-box">
                <Card>
                    <CardContent>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={4}>
                                <Box className="stat-item">
                                    <GroupIcon sx={{fontSize: 40, color: 'primary.main'}}/>
                                    <Box>
                                        <Typography variant="h4">{groups.length}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Gruppen gesamt
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box className="stat-item">
                                    <PersonIcon sx={{fontSize: 40, color: 'success.main'}}/>
                                    <Box>
                                        <Typography variant="h4">{getTotalMembers()}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Mitglieder gesamt
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box className="stat-item">
                                    <DownloadIcon sx={{fontSize: 40, color: 'info.main'}}/>
                                    <Box>
                                        <Typography variant="h4">Excel</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Export verfügbar
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Box>

            {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <CircularProgress size={60}/>
                </Box>
            ) : groups.length === 0 ? (
                <Alert severity="info">
                    Keine Gruppen vorhanden. Erstellen Sie eine neue Gruppe im Dashboard.
                </Alert>
            ) : (
                <Grid container spacing={3} className="groups-grid">
                    {groups.map((group) => (
                        <Grid item xs={12} md={6} lg={4} key={group.id}>
                            <Card className="group-card">
                                <CardContent>
                                    <Box className="card-header">
                                        <Typography variant="h5" component="h2" gutterBottom>
                                            {group.name}
                                        </Typography>
                                        <Chip
                                            label={`${group.members.length} Mitglieder`}
                                            color="primary"
                                            size="small"
                                        />
                                    </Box>

                                    {group.description && (
                                        <Typography variant="body2" color="text.secondary" className="description">
                                            {group.description}
                                        </Typography>
                                    )}

                                    <Box className="group-info">
                                        <Typography variant="caption" color="text.secondary">
                                            <strong>Erstellt von:</strong> {group.createdByUsername}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            <strong>Erstellt am:</strong>{' '}
                                            {new Date(group.createdAt).toLocaleDateString('de-DE', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </Typography>
                                        {group.unit && (
                                            <Typography variant="caption" color="text.secondary">
                                                <strong>Einheit:</strong> {group.unit.name}{group.unit.city ? ` - ${group.unit.city}` : ''}
                                            </Typography>
                                        )}
                                    </Box>

                                    <Box className="members-preview">
                                        <Typography variant="subtitle2" gutterBottom>
                                            Mitglieder:
                                        </Typography>
                                        {group.members.slice(0, 3).map((member, index) => (
                                            <Typography key={index} variant="body2" color="text.secondary">
                                                • {member.firstName} {member.lastName}
                                            </Typography>
                                        ))}
                                        {group.members.length > 3 && (
                                            <Typography variant="body2" color="primary">
                                                ... und {group.members.length - 3} weitere
                                            </Typography>
                                        )}
                                    </Box>
                                </CardContent>

                                <CardActions className="card-actions">
                                    <Tooltip title="Gruppe anzeigen">
                                        <IconButton
                                            color="primary"
                                            onClick={() => navigate(`/groups/${group.id}`)}
                                            size="small"
                                        >
                                            <VisibilityIcon/>
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Als Excel exportieren">
                                        <IconButton
                                            color="success"
                                            onClick={() => handleExportSingle(group.id)}
                                            disabled={exportingGroupId === group.id}
                                            size="small"
                                        >
                                            {exportingGroupId === group.id ? (
                                                <CircularProgress size={20}/>
                                            ) : (
                                                <DownloadIcon/>
                                            )}
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Gruppe löschen">
                                        <IconButton
                                            color="error"
                                            onClick={() => handleDeleteGroup(group.id, group.name)}
                                            size="small"
                                        >
                                            <DeleteIcon/>
                                        </IconButton>
                                    </Tooltip>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Voranmeldungen Header ähnlich wie Gruppen: roter Titel links, Export-Button rechts */}
            <Box className="page-header" sx={{mt: 3}}>
                <Box>
                    <Typography variant="h3" component="h1" gutterBottom className="page-title">
                        <GroupIcon sx={{fontSize: 36, mr: 1, verticalAlign: 'middle'}}/>
                        Alle Voranmeldungen
                    </Typography>
                    <Typography variant="subtitle1">Übersicht aller Voranmeldungen im System</Typography>
                </Box>
                <Button
                    variant="contained"
                    color="success"
                    size="large"
                    startIcon={exporting ? <CircularProgress size={20} color="inherit"/> : <FileDownloadIcon/>}
                    onClick={handleExportPreRegisters}
                    disabled={exporting || preRegisters.length === 0}
                    sx={{minWidth: 200}}
                >
                    {exporting ? 'Export...' : 'Alle Voranmeldungen exportieren'}
                </Button>
            </Box>

            {/* Voranmeldungs-Statistik Card (unter dem Header) */}
            <Box className="statistics-box" sx={{mt: 2}}>
                <Card>
                    <CardContent>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Box className="stat-item">
                                    <GroupIcon sx={{fontSize: 36, color: 'error.main'}}/>
                                    <Box>
                                        <Typography variant="h5">{preRegisters.length}</Typography>
                                        <Typography variant="body2" color="text.secondary">Voranmeldungen gesamt</Typography>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box className="stat-item">
                                    <PersonIcon sx={{fontSize: 36, color: 'error.main'}}/>
                                    <Box>
                                        <Typography variant="h5">{getTotalPreRegisterParticipants()}</Typography>
                                        <Typography variant="body2" color="text.secondary">Teilnehmer gesamt</Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Box>

            {preLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                    <CircularProgress/>
                </Box>
            ) : preRegisters.length === 0 ? (
                <Alert severity="info" sx={{mt: 2}}>Keine Voranmeldungen vorhanden.</Alert>
            ) : (
                <Grid container spacing={2} sx={{mt: 2}}>
                    {preRegisters.map(pr => (
                        <Grid item xs={12} md={6} key={pr.id}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6">{pr.firstName} {pr.lastName}</Typography>
                                    <Typography variant="body2">Email: {pr.email}</Typography>
                                    <Typography variant="body2">Mobil: {pr.mobileNumber}</Typography>
                                    <Typography variant="body2">Stadt: {pr.city}</Typography>
                                    <Typography variant="body2">Teilnehmer: {pr.amountOfPeople}</Typography>
                                </CardContent>
                                <CardActions>
                                    <Button size="small" onClick={() => navigate(`/groups/prerequest/${pr.id}`)}>Bearbeiten</Button>
                                    <Button size="small" onClick={() => navigate(`/preregisters/${pr.id}`)}>Details</Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Container>
    );
};

export default AllGroups;

