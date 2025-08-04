import React from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Divider,
  Alert,
} from '@mui/material';
import {
  CheckCircle,
  Warning,
  Error,
  Info,
  Memory,
  Storage,
  Speed,
  ThermostatAuto,
  BatteryChargingFull,
  NetworkCheck,
} from '@mui/icons-material';
import { useAppSelector } from '../store/hooks';

const Hardware: React.FC = () => {
  const { results } = useAppSelector((state) => state.diagnostics);
  const { info } = useAppSelector((state) => state.system);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Error color="error" />;
      case 'error':
        return <Error color="error" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'info':
        return <Info color="info" />;
      default:
        return <CheckCircle color="success" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      default:
        return 'success';
    }
  };

  const componentCategories = [
    {
      title: 'CPU',
      icon: <Speed />,
      diagnostics: results.filter((r) => r.component === 'CPU'),
    },
    {
      title: 'GPU',
      icon: <Speed />,
      diagnostics: results.filter((r) => r.component === 'GPU'),
    },
    {
      title: 'Memory',
      icon: <Memory />,
      diagnostics: results.filter((r) => r.component === 'Memory'),
    },
    {
      title: 'Storage',
      icon: <Storage />,
      diagnostics: results.filter((r) => r.component === 'Storage'),
    },
    {
      title: 'Thermal',
      icon: <ThermostatAuto />,
      diagnostics: results.filter((r) => r.category === 'thermal'),
    },
    {
      title: 'Battery',
      icon: <BatteryChargingFull />,
      diagnostics: results.filter((r) => r.component === 'Battery'),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Hardware Diagnostics
      </Typography>

      {/* Summary Alert */}
      {results.length > 0 && (
        <Alert
          severity={
            results.some((r) => r.severity === 'critical' || r.severity === 'error')
              ? 'error'
              : results.some((r) => r.severity === 'warning')
              ? 'warning'
              : 'success'
          }
          sx={{ mb: 3 }}
        >
          {results.filter((r) => r.severity === 'critical' || r.severity === 'error').length} critical issues,{' '}
          {results.filter((r) => r.severity === 'warning').length} warnings found
        </Alert>
      )}

      <Grid container spacing={3}>
        {componentCategories.map((category) => (
          <Grid item xs={12} md={6} key={category.title}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                {category.icon}
                <Typography variant="h6" sx={{ ml: 1 }}>
                  {category.title}
                </Typography>
                <Box sx={{ ml: 'auto' }}>
                  {category.diagnostics.length === 0 ? (
                    <Chip
                      icon={<CheckCircle />}
                      label="Healthy"
                      color="success"
                      size="small"
                    />
                  ) : (
                    <Chip
                      label={`${category.diagnostics.length} issues`}
                      color="warning"
                      size="small"
                    />
                  )}
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {category.diagnostics.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No issues detected. All components operating normally.
                </Typography>
              ) : (
                <List dense>
                  {category.diagnostics.map((diagnostic, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>{getSeverityIcon(diagnostic.severity)}</ListItemIcon>
                      <ListItemText
                        primary={diagnostic.message}
                        secondary={
                          <>
                            {diagnostic.recommendation && (
                              <Typography variant="caption" component="span">
                                Recommendation: {diagnostic.recommendation}
                              </Typography>
                            )}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Detailed Hardware Info */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Hardware Configuration
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <List>
              <ListItem>
                <ListItemText
                  primary="Processor"
                  secondary={info?.cpu?.model || 'Loading...'}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Graphics Card"
                  secondary={info?.gpu?.model || 'Loading...'}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Memory"
                  secondary={
                    info?.memory
                      ? `${(info.memory.total / 1024 / 1024 / 1024).toFixed(0)} GB ${info.memory.type} @ ${info.memory.speed} MHz`
                      : 'Loading...'
                  }
                />
              </ListItem>
            </List>
          </Grid>
          <Grid item xs={12} md={6}>
            <List>
              <ListItem>
                <ListItemText
                  primary="Primary Storage"
                  secondary={
                    info?.storage?.[0]
                      ? `${(info.storage[0].size / 1024 / 1024 / 1024).toFixed(0)} GB ${info.storage[0].type}`
                      : 'Loading...'
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Operating System"
                  secondary={
                    info?.os
                      ? `Windows ${info.os.version} Build ${info.os.build}`
                      : 'Loading...'
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="System Uptime"
                  secondary={
                    info?.os
                      ? `${Math.floor(info.os.uptime / 3600)} hours`
                      : 'Loading...'
                  }
                />
              </ListItem>
            </List>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default Hardware;