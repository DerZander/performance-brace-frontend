import React from 'react';
import {useNavigate} from 'react-router-dom';
import {AppBar, Avatar, Box, Button, Divider, Drawer, IconButton, List, ListItem, ListItemIcon, ListItemText, Menu, MenuItem, Toolbar, Typography, useMediaQuery, useTheme,} from '@mui/material';
import {AccountCircle, Add as AddIcon, Business, Dashboard as DashboardIcon, ExpandMore, Groups as GroupsIcon, LocalFireDepartment, Logout, Menu as MenuIcon, PeopleAlt,} from '@mui/icons-material';
import {useAuth} from '../../context/AuthContext';
import '../../assets/styles/components/Navbar.scss';

const Navbar = () => {
    const navigate = useNavigate();
    const {user, logout, canManageAll, isAdmin} = useAuth();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
    const [adminAnchorEl, setAdminAnchorEl] = React.useState(null);

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleAdminOpen = (event) => {
        setAdminAnchorEl(event.currentTarget);
    };
    const handleAdminClose = () => {
        setAdminAnchorEl(null);
    };

    const handleMobileMenuToggle = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    const handleMobileMenuClose = () => {
        setMobileMenuOpen(false);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        handleClose();
        handleMobileMenuClose();
    };

    const handleNavigation = (path) => {
        navigate(path);
        handleMobileMenuClose();
    };

    const menuItems = [
        {text: 'Dashboard', icon: <DashboardIcon/>, path: '/dashboard', show: true},
        {text: 'Voranmeldung', icon: <GroupsIcon/>, path: '/groups/prerequest', show: true},
        {text: 'Voranmeldungen', icon: <GroupsIcon/>, path: '/preregisters', show: canManageAll()},
        // Admin links are shown in a dropdown on desktop; keep them in the drawer for mobile
        {text: 'Alle Anmeldungen', icon: <GroupsIcon/>, path: '/admin/all-groups', show: canManageAll()},
        {text: 'Benutzer', icon: <PeopleAlt/>, path: '/admin/users', show: isAdmin()},
        {text: 'Einheiten', icon: <Business/>, path: '/admin/units', show: isAdmin()},
        {text: 'News', icon: <AddIcon/>, path: '/admin/news', show: isAdmin()},
        {text: 'Settings', icon: <AccountCircle/>, path: '/admin/settings', show: isAdmin()},
    ];

    return (
        <AppBar position="sticky" className="navbar">
            <Toolbar>
                <Box className="navbar-brand" onClick={() => handleNavigation('/dashboard')} sx={{cursor: 'pointer'}}>
                    <LocalFireDepartment className="brand-icon"/>
                    <Box sx={{display: {xs: 'none', sm: 'block'}}}>
                        <Typography variant="h6" className="brand-title">
                            Leistungsspange 2026
                        </Typography>
                        <Typography variant="caption" className="brand-subtitle">
                            Bedburg Feuerwehr
                        </Typography>
                    </Box>
                    <Box sx={{display: {xs: 'block', sm: 'none'}}}>
                        <Typography variant="h6" className="brand-title" sx={{fontSize: '1rem'}}>
                            LS 2026
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{flexGrow: 1}}/>

                {isMobile ? (
                    <>
                        <IconButton
                            size="large"
                            onClick={handleMobileMenuToggle}
                            color="inherit"
                            edge="end"
                        >
                            <MenuIcon/>
                        </IconButton>
                        <Drawer
                            anchor="right"
                            open={mobileMenuOpen}
                            onClose={handleMobileMenuClose}
                            slotProps={{
                                paper: {sx: {width: 280}}
                            }}
                        >
                            <Box sx={{p: 2}}>
                                <Box sx={{mb: 2, textAlign: 'center'}}>
                                    <Avatar sx={{width: 60, height: 60, margin: '0 auto', mb: 1, bgcolor: 'primary.main'}}>
                                        {user?.firstName?.[0]?.toUpperCase() || 'U'}
                                    </Avatar>
                                    <Typography variant="subtitle1" fontWeight={600}>
                                        {user?.firstName} {user?.lastName}
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        {user?.email}
                                    </Typography>
                                </Box>
                                <Divider sx={{mb: 2}}/>
                                <List>
                                    {menuItems.filter(item => item.show).map((item) => (
                                        <ListItem
                                            button
                                            key={item.text}
                                            onClick={() => handleNavigation(item.path)}
                                            sx={{borderRadius: 1, mb: 0.5}}
                                        >
                                            <ListItemIcon>{item.icon}</ListItemIcon>
                                            <ListItemText primary={item.text}/>
                                        </ListItem>
                                    ))}
                                    <Divider sx={{my: 2}}/>
                                    <ListItem
                                        button
                                        onClick={() => handleNavigation('/profile')}
                                        sx={{borderRadius: 1, mb: 0.5}}
                                    >
                                        <ListItemIcon><AccountCircle/></ListItemIcon>
                                        <ListItemText primary="Profil"/>
                                    </ListItem>
                                    <ListItem
                                        button
                                        onClick={handleLogout}
                                        sx={{borderRadius: 1, color: 'error.main'}}
                                    >
                                        <ListItemIcon><Logout color="error"/></ListItemIcon>
                                        <ListItemText primary="Abmelden"/>
                                    </ListItem>
                                </List>
                            </Box>
                        </Drawer>
                    </>
                ) : (
                    <Box className="navbar-menu">
                        <Button
                            color="inherit"
                            startIcon={<DashboardIcon/>}
                            onClick={() => navigate('/dashboard')}
                            className="nav-button"
                        >
                            Dashboard
                        </Button>

                        {/*<Button*/}
                        {/*    color="inherit"*/}
                        {/*    startIcon={<GroupsIcon/>}*/}
                        {/*    onClick={() => navigate('/groups/prerequest')}*/}
                        {/*    className="nav-button"*/}
                        {/*>*/}
                        {/*    Voranmeldung*/}
                        {/*</Button>*/}

                        {/*{canManageAll() && (*/}
                        {/*    <Button*/}
                        {/*        color="inherit"*/}
                        {/*        startIcon={<GroupsIcon/>}*/}
                        {/*        onClick={() => navigate('/preregisters')}*/}
                        {/*        className="nav-button"*/}
                        {/*    >*/}
                        {/*        Voranmeldungen*/}
                        {/*    </Button>*/}
                        {/*)}*/}

                        {isAdmin() && (
                            <>
                                <Button
                                    color="inherit"
                                    startIcon={<PeopleAlt/>}
                                    endIcon={<ExpandMore/>}
                                    onClick={handleAdminOpen}
                                    className="nav-button"
                                    aria-controls={adminAnchorEl ? 'admin-menu' : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={adminAnchorEl ? 'true' : undefined}
                                >
                                    Admin
                                </Button>
                                <Menu id="admin-menu" anchorEl={adminAnchorEl} open={Boolean(adminAnchorEl)} onClose={handleAdminClose}>
                                    <MenuItem onClick={() => {
                                        navigate('/admin/all-groups');
                                        handleAdminClose();
                                    }}>Alle Anmeldungen</MenuItem>
                                    <MenuItem onClick={() => {
                                        navigate('/admin/users');
                                        handleAdminClose();
                                    }}>Benutzer</MenuItem>
                                    <MenuItem onClick={() => {
                                        navigate('/admin/units');
                                        handleAdminClose();
                                    }}>Einheiten</MenuItem>
                                    <MenuItem onClick={() => {
                                        navigate('/admin/news');
                                        handleAdminClose();
                                    }}>News</MenuItem>
                                    <MenuItem onClick={() => {
                                        navigate('/admin/settings');
                                        handleAdminClose();
                                    }}>Settings</MenuItem>
                                </Menu>
                            </>
                        )}

                        <IconButton
                            size="large"
                            onClick={handleMenu}
                            color="inherit"
                            className="user-button"
                        >
                            <Avatar className="user-avatar">
                                {user?.firstName?.[0]?.toUpperCase() || 'U'}
                            </Avatar>
                        </IconButton>

                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                            className="user-menu"
                        >
                            <Box className="menu-header">
                                <Typography variant="subtitle1" fontWeight={600}>
                                    {user?.firstName} {user?.lastName}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    {user?.email}
                                </Typography>
                            </Box>
                            <Divider/>
                            <MenuItem onClick={() => {
                                navigate('/profile');
                                handleClose();
                            }}>
                                <AccountCircle fontSize="small" style={{marginRight: 8}}/>
                                Profil
                            </MenuItem>
                            <MenuItem onClick={handleLogout}>
                                <Logout fontSize="small" style={{marginRight: 8}}/>
                                Abmelden
                            </MenuItem>
                        </Menu>
                    </Box>
                )}
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;
