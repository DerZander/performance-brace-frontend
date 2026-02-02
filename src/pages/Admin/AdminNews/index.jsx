import React, {useEffect, useState} from 'react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    IconButton,
    Paper,
    Snackbar,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    TextField,
    Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import newsService from '../../../services/newsService';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';

const TabPanel = ({children, value, index, sx}) => {
    return (
        <div role="tabpanel" hidden={value !== index}>
            {value === index && (
                <Box sx={{height: 'calc(70vh - 48px)', overflow: 'auto', ...sx}}>{children}</Box>
            )}
        </div>
    );
};

const AdminNews = () => {
    const [news, setNews] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({id: null, title: '', content: '', isPublished: false, publishedAt: '', startDisplayAt: '', endDisplayAt: ''});
    const [tabIndex, setTabIndex] = useState(0);
    const [snackbar, setSnackbar] = useState({open: false, message: '', severity: 'success'});

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        try {
            const data = await newsService.getAllNews();
            setNews(data.content || data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleOpenCreate = () => {
        setEditing(null);
        setForm({id: null, title: '', content: '', isPublished: false, publishedAt: '', startDisplayAt: '', endDisplayAt: ''});
        setEditingId(null);
        setTabIndex(0);
        setOpen(true);
    };

    const handleOpenEdit = (item) => {
        const id = item?.id ?? item?.ID ?? item?._id ?? null;
        // ensure editing has explicit id field to avoid undefined later
        setEditing({...(item || {}), id});
        setEditingId(id);
        // set id directly on form so save uses it
        setForm(f => ({...f, id: id ?? null}));
        setForm({
            title: item.title || '',
            content: item.content || '',
            isPublished: !!item.isPublished,
            publishedAt: item.publishedAt ? new Date(item.publishedAt).toISOString().slice(0, 16) : '',
            startDisplayAt: item.startDisplayAt ? new Date(item.startDisplayAt).toISOString().slice(0, 16) : '',
            endDisplayAt: item.endDisplayAt ? new Date(item.endDisplayAt).toISOString().slice(0, 16) : ''
        });
        setTabIndex(0);
        setOpen(true);
    };

    const handleSave = async () => {
        try {
            const payload = {
                title: form.title,
                content: form.content,
                isPublished: form.isPublished,
                publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
                startDisplayAt: form.startDisplayAt ? new Date(form.startDisplayAt).toISOString() : null,
                endDisplayAt: form.endDisplayAt ? new Date(form.endDisplayAt).toISOString() : null,
            };

            // prefer explicit id stored in form (set when opening edit)
            let idToUpdate = form?.id ?? editingId ?? editing?.id ?? null;
            if ((idToUpdate === null || typeof idToUpdate === 'undefined') && editing) {
                // try to find by id fields or by content/title match
                const found = news.find(n => (n.title === editing.title && n.content === editing.content) || n.id === editing.id);
                if (found) idToUpdate = found.id;
            }
            // ensure numeric id if possible
            if (idToUpdate !== null && typeof idToUpdate !== 'undefined') {
                idToUpdate = typeof idToUpdate === 'string' ? (isNaN(Number(idToUpdate)) ? idToUpdate : Number(idToUpdate)) : idToUpdate;
            }
            if (idToUpdate !== null && typeof idToUpdate !== 'undefined') {
                await newsService.updateNews(idToUpdate, payload);
                setSnackbar({open: true, message: 'News aktualisiert', severity: 'success'});
            } else {
                await newsService.createNews(payload);
                setSnackbar({open: true, message: 'News erstellt', severity: 'success'});
            }
            setOpen(false);
            setEditing(null);
            setEditingId(null);
            // Aktualisiere Liste lokal: einfacher Weg ist reload, aber wir versuchen lokale Konsistenz
            await load();
        } catch (e) {
            console.error(e);
            setSnackbar({open: true, message: e?.response?.data?.message || 'Fehler beim Speichern', severity: 'error'});
        }
    };

    const handleDelete = async (id) => {
        // defensive checks (allow id === 0)
        const idToDelete = (typeof id !== 'undefined' && id !== null) ? id : null;
        if (idToDelete === null) {
            setSnackbar({open: true, message: 'Ungültige ID zum Löschen', severity: 'error'});
            return;
        }
        if (!window.confirm('News wirklich löschen?')) return;
        try {
            await newsService.deleteNews(idToDelete);
            // lokale Liste aktualisieren ohne kompletten Reload
            setNews(prev => prev.filter(n => n.id !== idToDelete));
            setSnackbar({open: true, message: 'News gelöscht', severity: 'success'});
        } catch (e) {
            console.error(e);
            setSnackbar({open: true, message: e?.response?.data?.message || 'Fehler beim Löschen', severity: 'error'});
        }
    };

    const handleTabChange = (event, newValue) => {
        setTabIndex(newValue);
    };

    // ensure editingId resets when closing without saving
    const handleClose = () => {
        setOpen(false);
        setEditing(null);
        setEditingId(null);
    };

    return (
        <Box p={2}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h5">News verwalten</Typography>
                <Button variant="contained" startIcon={<AddIcon/>} onClick={handleOpenCreate}>Neue News</Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Titel</TableCell>
                            <TableCell>Autor</TableCell>
                            <TableCell>Veröffentlicht</TableCell>
                            <TableCell>Start Anzeige</TableCell>
                            <TableCell>Ende Anzeige</TableCell>
                            <TableCell>Aktionen</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {news.map((n) => (
                            <TableRow key={n.id}>
                                <TableCell>{n.title}</TableCell>
                                <TableCell>{n.authorName}</TableCell>
                                <TableCell>{n.isPublished ? 'Ja' : 'Nein'}</TableCell>
                                <TableCell>{n.startDisplayAt ? new Date(n.startDisplayAt).toLocaleString() : ''}</TableCell>
                                <TableCell>{n.endDisplayAt ? new Date(n.endDisplayAt).toLocaleString() : ''}</TableCell>
                                <TableCell>
                                    <IconButton onClick={() => handleOpenEdit(n)}><EditIcon/></IconButton>
                                    <IconButton onClick={() => handleDelete(n.id)}><DeleteIcon/></IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog
                open={open}
                onClose={handleClose}
                fullWidth
                maxWidth="lg"
                PaperProps={{sx: {width: '95%', maxWidth: '1200px'}}}
            >
                <DialogTitle>{editing ? 'News bearbeiten' : 'News erstellen'}</DialogTitle>
                <DialogContent sx={{pt: 0, pb: 0, height: '70vh'}}>
                    <Tabs value={tabIndex} onChange={handleTabChange} aria-label="news tabs" sx={{borderBottom: 1, borderColor: 'divider'}}>
                        <Tab label="Bearbeiten"/>
                        <Tab label="Vorschau"/>
                    </Tabs>

                    <TabPanel value={tabIndex} index={0}>
                        <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
                            <TextField label="Titel" fullWidth value={form.title} onChange={e => setForm({...form, title: e.target.value})}/>

                            <TextField
                                label="Inhalt (Markdown)"
                                fullWidth
                                multiline
                                value={form.content}
                                onChange={e => setForm({...form, content: e.target.value})}
                                sx={{minHeight: 200, maxHeight: '50vh', overflow: 'auto'}}
                            />

                            <FormControlLabel
                                control={<Checkbox checked={form.isPublished} onChange={e => setForm({...form, isPublished: e.target.checked})}/>}
                                label="Veröffentlicht"
                            />

                            <Box display="flex" gap={2}>
                                <TextField
                                    label="Veröffentlicht am"
                                    type="datetime-local"
                                    value={form.publishedAt}
                                    onChange={e => setForm({...form, publishedAt: e.target.value})}
                                    sx={{flex: 1}}
                                    InputLabelProps={{shrink: true}}
                                />
                                <TextField
                                    label="Anzeigen ab"
                                    type="datetime-local"
                                    value={form.startDisplayAt}
                                    onChange={e => setForm({...form, startDisplayAt: e.target.value})}
                                    sx={{flex: 1}}
                                    InputLabelProps={{shrink: true}}
                                />
                                <TextField
                                    label="Anzeigen bis"
                                    type="datetime-local"
                                    value={form.endDisplayAt}
                                    onChange={e => setForm({...form, endDisplayAt: e.target.value})}
                                    sx={{flex: 1}}
                                    InputLabelProps={{shrink: true}}
                                />
                            </Box>
                        </Box>
                    </TabPanel>

                    <TabPanel value={tabIndex} index={1} sx={{px: 0}}>
                        <Box sx={{p: 2}}>
                            <Typography variant="subtitle1">Vorschau</Typography>
                            <Paper variant="outlined" sx={{p: 2, mt: 1}}>
                                <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{form.content || 'Kein Inhalt'}</ReactMarkdown>
                            </Paper>
                        </Box>
                    </TabPanel>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Abbrechen</Button>
                    <Button variant="contained" onClick={handleSave}>Speichern</Button>
                </DialogActions>
            </Dialog>
            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({...s, open: false}))}>
                <Alert onClose={() => setSnackbar(s => ({...s, open: false}))} severity={snackbar.severity} sx={{width: '100%'}}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AdminNews;
