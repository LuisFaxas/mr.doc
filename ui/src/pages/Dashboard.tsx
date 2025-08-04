import React, { useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Card,
  CardContent,
  Tooltip,
} from '@mui/material';
import {
  ThermostatAuto,
  Memory,
  Storage,
  Speed,
  Warning,
  CheckCircle,
  Info,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { fetchSystemInfo } from '../store/slices/systemSlice';
import SystemMetrics from '../components/SystemMetrics';
import TemperatureGauge from '../components/TemperatureGauge';
import PerformanceChart from '../components/PerformanceChart';

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { info, realtimeData, isLoading } = useAppSelector((state) => state.system);
  const { activeAlerts } = useAppSelector((state) => state.diagnostics);

  useEffect(() => {
    // Only fetch once on mount, real-time updates come from the engine
    dispatch(fetchSystemInfo());
    // Remove the interval - let the engine handle updates
  }, [dispatch]);

  if (isLoading && !info) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
      </Box>
    );
  }

  const cpuTemp = realtimeData?.cpu?.temperature || info?.cpu?.temperature || 0;
  const gpuTemp = realtimeData?.gpu?.temperature || info?.gpu?.temperature || 0;
  const cpuLoad = realtimeData?.cpu?.load || info?.cpu?.load || 0;
  const gpuLoad = realtimeData?.gpu?.load || info?.gpu?.load || 0;

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        System Dashboard
      </Typography>

      {/* Alerts Section */}
      {activeAlerts.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'error.dark' }}>
          <Typography variant="h6" gutterBottom>
            Active Alerts
          </Typography>
          {activeAlerts.map((alert, index) => (
            <Box key={index} sx={{ mb: 1 }}>
              <Typography variant="body2">
                {alert.component}: {alert.message}
              </Typography>
            </Box>
          ))}
        </Paper>
      )}

      {/* System Overview */}
      <Grid container spacing={3}>
        {/* CPU Card */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Speed sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6">CPU</Typography>
                <Tooltip title="Your processor (CPU) handles all the calculations and instructions your computer needs to run programs. Think of it as your computer's brain." arrow>
                  <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
                </Tooltip>
              </Box>
              <Tooltip title={`CPU usage: ${cpuLoad.toFixed(1)}% of processing power is currently being used. Lower is better for responsiveness.`}>
                <Typography variant="h4" sx={{ mb: 1 }}>
                  {cpuLoad.toFixed(1)}%
                </Typography>
              </Tooltip>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ThermostatAuto fontSize="small" />
                <Tooltip title={`CPU temperature: ${cpuTemp}°C. Ideal range is 30-70°C. Above 85°C may cause performance throttling to prevent damage.`}>
                  <Typography variant="body2">{cpuTemp}°C</Typography>
                </Tooltip>
                <Chip
                  label={cpuTemp > 85 ? 'Hot' : 'Normal'}
                  size="small"
                  color={cpuTemp > 85 ? 'error' : 'success'}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                {info?.cpu?.brand || 'Loading...'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* GPU Card */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Speed sx={{ mr: 1, color: 'secondary.main' }} />
                <Typography variant="h6">GPU</Typography>
                <Tooltip title="Your graphics card (GPU) renders images, videos, and animations. It's especially important for gaming, video editing, and AI workloads." arrow>
                  <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
                </Tooltip>
              </Box>
              <Tooltip title={`GPU usage: ${gpuLoad.toFixed(1)}% of graphics processing power is being used. High usage during gaming or rendering is normal.`}>
                <Typography variant="h4" sx={{ mb: 1 }}>
                  {gpuLoad.toFixed(1)}%
                </Typography>
              </Tooltip>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ThermostatAuto fontSize="small" />
                <Tooltip title={`GPU temperature: ${gpuTemp}°C. RTX 4090 can safely operate up to 83°C. Above 80°C, performance may be slightly reduced.`}>
                  <Typography variant="body2">{gpuTemp}°C</Typography>
                </Tooltip>
                <Chip
                  label={gpuTemp > 80 ? 'Hot' : 'Normal'}
                  size="small"
                  color={gpuTemp > 80 ? 'error' : 'success'}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                {info?.gpu?.model || 'Loading...'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Memory Card */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Memory sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="h6">Memory</Typography>
                <Tooltip title="RAM (Memory) is your computer's short-term memory. It temporarily stores data that programs are actively using for quick access." arrow>
                  <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
                </Tooltip>
              </Box>
              <Tooltip title={`Memory usage: ${info?.memory ? ((info.memory.used / info.memory.total) * 100).toFixed(1) : '0'}% of RAM is in use. If this stays above 90%, you may experience slowdowns.`}>
                <Typography variant="h4" sx={{ mb: 1 }}>
                  {info?.memory ? ((info.memory.used / info.memory.total) * 100).toFixed(1) : '0'}%
                </Typography>
              </Tooltip>
              <Typography variant="body2">
                {info?.memory ? `${(info.memory.used / 1024 / 1024 / 1024).toFixed(1)} / ${(info.memory.total / 1024 / 1024 / 1024).toFixed(1)} GB` : 'Loading...'}
              </Typography>
              <Tooltip title="DDR5 is the latest memory technology. Higher MHz means faster data transfer rates.">
                <Typography variant="caption" color="text.secondary">
                  DDR5-{info?.memory?.speed || '5600'} MHz
                </Typography>
              </Tooltip>
            </CardContent>
          </Card>
        </Grid>

        {/* Storage Card */}
        <Grid item xs={12} md={6} lg={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Storage sx={{ mr: 1, color: 'warning.main' }} />
                <Typography variant="h6">Storage</Typography>
                <Tooltip title="Your storage drive (SSD/HDD) permanently stores your files, programs, and operating system. SSDs are much faster than traditional HDDs." arrow>
                  <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
                </Tooltip>
              </Box>
              {info?.storage?.[0] && (
                <>
                  <Tooltip title={`Storage usage: ${((info.storage[0].used / info.storage[0].size) * 100).toFixed(1)}% full. Keep at least 10-15% free for optimal performance.`}>
                    <Typography variant="h4" sx={{ mb: 1 }}>
                      {((info.storage[0].used / info.storage[0].size) * 100).toFixed(1)}%
                    </Typography>
                  </Tooltip>
                  <Typography variant="body2">
                    {(info.storage[0].used / 1024 / 1024 / 1024).toFixed(0)} / {(info.storage[0].size / 1024 / 1024 / 1024).toFixed(0)} GB
                  </Typography>
                  <Tooltip title="NVMe SSDs are the fastest storage technology available, perfect for quick boot times and fast file transfers.">
                    <Typography variant="caption" color="text.secondary">
                      {info.storage[0].type} - {info.storage[0].interface}
                    </Typography>
                  </Tooltip>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Temperature and Performance Charts */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Temperature Monitor
              </Typography>
              <Tooltip title="Real-time temperature monitoring helps prevent thermal throttling and hardware damage. Your Legion Pro 7i has advanced cooling to handle high loads." arrow>
                <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            </Box>
            <TemperatureGauge
              cpuTemp={cpuTemp}
              gpuTemp={gpuTemp}
              systemTemp={info?.thermal?.system?.[0]?.temperature || 0}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Performance Trends
              </Typography>
              <Tooltip title="Track your system's performance over time. Sudden spikes or consistent high usage may indicate background processes or optimization opportunities." arrow>
                <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            </Box>
            <PerformanceChart />
          </Paper>
        </Grid>
      </Grid>

      {/* System Metrics */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <SystemMetrics />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;