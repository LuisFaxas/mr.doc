import React from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Switch,
  Button,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Grid,
} from '@mui/material';
import {
  Notifications,
  Update,
  BugReport,
  Palette,
  Language,
  Storage,
  Security,
} from '@mui/icons-material';

const Settings: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Settings
      </Typography>

      <Grid container spacing={3}>
        {/* General Settings */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              General
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Start with Windows"
                  secondary="Launch Mr.Doc when Windows starts"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Minimize to tray"
                  secondary="Keep running in system tray when closed"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Check for updates"
                  secondary="Automatically check for new versions"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Appearance */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Appearance
            </Typography>
            <List>
              <ListItem>
                <ListItemText primary="Theme" />
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select defaultValue="dark">
                    <MenuItem value="dark">Dark</MenuItem>
                    <MenuItem value="light">Light</MenuItem>
                    <MenuItem value="auto">Auto</MenuItem>
                  </Select>
                </FormControl>
              </ListItem>
              <ListItem>
                <ListItemText primary="Language" />
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select defaultValue="en">
                    <MenuItem value="en">English</MenuItem>
                    <MenuItem value="es">Español</MenuItem>
                    <MenuItem value="fr">Français</MenuItem>
                  </Select>
                </FormControl>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Animations"
                  secondary="Enable smooth transitions"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Monitoring */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Monitoring
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Real-time monitoring"
                  secondary="Continuously monitor system metrics"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText primary="Update interval" />
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select defaultValue={1000}>
                    <MenuItem value={500}>0.5 sec</MenuItem>
                    <MenuItem value={1000}>1 sec</MenuItem>
                    <MenuItem value={2000}>2 sec</MenuItem>
                    <MenuItem value={5000}>5 sec</MenuItem>
                  </Select>
                </FormControl>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Hardware monitoring"
                  secondary="Monitor CPU, GPU, Memory, Storage"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Notifications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Notifications
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Critical alerts"
                  secondary="Notify for critical system issues"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Temperature warnings"
                  secondary="Alert when components overheat"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Performance issues"
                  secondary="Notify about performance degradation"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Data & Privacy */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Data & Privacy
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Telemetry"
                  secondary="Share anonymous usage data to improve Mr.Doc"
                />
                <ListItemSecondaryAction>
                  <Switch />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Error reporting"
                  secondary="Automatically send crash reports"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Local data storage"
                  secondary="All data is stored locally on your device"
                />
              </ListItem>
            </List>
            <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
              <Button variant="outlined" startIcon={<Storage />}>
                Clear Cache
              </Button>
              <Button variant="outlined" startIcon={<Security />}>
                Export Data
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* About */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              About
            </Typography>
            <Typography variant="body2" paragraph>
              Mr.Doc v0.1.0 - Advanced System Diagnostics for Windows
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Optimized for Lenovo Legion Pro 7i with Intel Core i9-14900HX and NVIDIA RTX 4090
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" startIcon={<Update />}>
                Check for Updates
              </Button>
              <Button variant="outlined" startIcon={<BugReport />}>
                Report Issue
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;