import React from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  ButtonGroup,
  Switch,
  FormControlLabel,
  Slider,
  Card,
  CardContent,
  CardActions,
  Chip,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  AcUnit,
  Speed,
  BatteryChargingFull,
  PowerSettingsNew,
  ThermostatAuto,
  Info,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { setPerformanceMode, setFanMode, setBatteryMode } from '../store/slices/legionSlice';

const Legion: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentProfile, thermalState } = useAppSelector((state) => state.legion);

  const handlePerformanceModeChange = (mode: 'quiet' | 'balanced' | 'performance') => {
    dispatch(setPerformanceMode(mode));
  };

  const handleFanModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setFanMode({ mode: event.target.checked ? 'custom' : 'auto' }));
  };

  const handleBatteryConservationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setBatteryMode({
      conservation: event.target.checked,
      rapidCharge: false,
    }));
  };

  const handleRapidChargeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setBatteryMode({
      conservation: false,
      rapidCharge: event.target.checked,
    }));
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Legion Control Center
      </Typography>

      <Grid container spacing={3}>
        {/* Performance Mode */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Speed sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Performance Mode</Typography>
              <Tooltip title="Choose how your laptop balances performance and power consumption. Quiet mode is best for battery life and silent operation. Performance mode unleashes full power for gaming and heavy workloads." arrow>
                <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            </Box>
            
            <ButtonGroup fullWidth size="large">
              <Tooltip title="Quiet Mode: CPU and GPU run at lower speeds for minimal fan noise. Ideal for web browsing, office work, and media consumption.">
                <Button
                  variant={currentProfile?.performanceMode === 'quiet' ? 'contained' : 'outlined'}
                  onClick={() => handlePerformanceModeChange('quiet')}
                  startIcon={<AcUnit />}
                >
                  Quiet
                </Button>
              </Tooltip>
              <Tooltip title="Balanced Mode: Automatically adjusts performance based on your current activity. Good for everyday use with occasional demanding tasks.">
                <Button
                  variant={currentProfile?.performanceMode === 'balanced' ? 'contained' : 'outlined'}
                  onClick={() => handlePerformanceModeChange('balanced')}
                >
                  Balanced
                </Button>
              </Tooltip>
              <Tooltip title="Performance Mode: Maximum CPU and GPU performance. Fans will run louder to maintain optimal temperatures. Best for gaming, rendering, and heavy workloads.">
                <Button
                  variant={currentProfile?.performanceMode === 'performance' ? 'contained' : 'outlined'}
                  onClick={() => handlePerformanceModeChange('performance')}
                  color="error"
                >
                  Performance
                </Button>
              </Tooltip>
            </ButtonGroup>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {currentProfile?.performanceMode === 'quiet' && 'Prioritizes quiet operation and battery life'}
              {currentProfile?.performanceMode === 'balanced' && 'Balanced performance and thermals'}
              {currentProfile?.performanceMode === 'performance' && 'Maximum performance, higher thermals'}
            </Typography>
          </Paper>
        </Grid>

        {/* Thermal Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <ThermostatAuto sx={{ mr: 1, color: 'warning.main' }} />
              <Typography variant="h6">Thermal Status</Typography>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      CPU
                    </Typography>
                    <Typography variant="h4">
                      {thermalState?.cpuTemp || 0}°C
                    </Typography>
                    <Typography variant="body2">
                      Fan: {thermalState?.cpuFanSpeed || 0} RPM
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      GPU
                    </Typography>
                    <Typography variant="h4">
                      {thermalState?.gpuTemp || 0}°C
                    </Typography>
                    <Typography variant="body2">
                      Fan: {thermalState?.gpuFanSpeed || 0} RPM
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Fan Control */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Fan Control
              </Typography>
              <Tooltip title="Control your laptop's cooling fans. Auto mode lets the system manage fan speeds intelligently. Custom mode gives you direct control but requires careful monitoring of temperatures." arrow>
                <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            </Box>
            
            <FormControlLabel
              control={
                <Switch
                  checked={currentProfile?.fanMode === 'custom'}
                  onChange={handleFanModeChange}
                />
              }
              label="Custom Fan Curves"
            />

            {currentProfile?.fanMode === 'custom' && (
              <Box sx={{ mt: 3 }}>
                <Typography gutterBottom>CPU Fan Speed</Typography>
                <Slider
                  defaultValue={50}
                  valueLabelDisplay="auto"
                  step={10}
                  marks
                  min={0}
                  max={100}
                />
                
                <Typography gutterBottom sx={{ mt: 2 }}>GPU Fan Speed</Typography>
                <Slider
                  defaultValue={50}
                  valueLabelDisplay="auto"
                  step={10}
                  marks
                  min={0}
                  max={100}
                />
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Battery Management */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <BatteryChargingFull sx={{ mr: 1, color: 'success.main' }} />
              <Typography variant="h6">Battery Management</Typography>
            </Box>

            <Stack spacing={2}>
              <Tooltip title="Conservation mode stops charging at 60-80% capacity. This significantly extends battery lifespan if you mostly use your laptop plugged in. Recommended for desk use.">
                <FormControlLabel
                  control={
                    <Switch
                      checked={currentProfile?.batteryConservation || false}
                      onChange={handleBatteryConservationChange}
                    />
                  }
                  label="Battery Conservation Mode"
                />
              </Tooltip>
              <Typography variant="caption" color="text.secondary">
                Limits charging to 60-80% to extend battery lifespan
              </Typography>

              <Tooltip title="Rapid charge uses higher current to charge your battery faster, reaching 80% in about 30 minutes. Use sparingly as it generates more heat and may reduce battery lifespan over time.">
                <FormControlLabel
                  control={
                    <Switch
                      checked={currentProfile?.rapidCharge || false}
                      onChange={handleRapidChargeChange}
                    />
                  }
                  label="Rapid Charge"
                />
              </Tooltip>
              <Typography variant="caption" color="text.secondary">
                Charges battery faster but may impact long-term health
              </Typography>
            </Stack>
          </Paper>
        </Grid>

        {/* Power Settings */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <PowerSettingsNew sx={{ mr: 1, color: 'info.main' }} />
              <Typography variant="h6">Advanced Power Settings</Typography>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Hybrid Mode
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                      <Chip
                        label="Off"
                        color={currentProfile?.hybridMode === 'off' ? 'primary' : 'default'}
                        onClick={() => {}}
                      />
                      <Chip
                        label="Auto"
                        color={currentProfile?.hybridMode === 'auto' ? 'primary' : 'default'}
                        onClick={() => {}}
                      />
                      <Chip
                        label="iGPU Only"
                        color={currentProfile?.hybridMode === 'igpu-only' ? 'primary' : 'default'}
                        onClick={() => {}}
                      />
                    </Stack>
                    <Tooltip title="Hybrid Mode automatically switches between integrated Intel graphics (for battery life) and dedicated RTX 4090 (for performance). iGPU Only mode disables the RTX 4090 completely for maximum battery life.">
                      <Typography variant="body2" color="text.secondary">
                        Controls GPU switching for better battery life
                      </Typography>
                    </Tooltip>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Overclock
                    </Typography>
                    <FormControlLabel
                      control={<Switch disabled />}
                      label="Enable GPU Overclock"
                    />
                    <Typography variant="body2" color="text.secondary">
                      Available in Performance mode only
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Network Boost
                    </Typography>
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Gaming Network Priority"
                    />
                    <Typography variant="body2" color="text.secondary">
                      Prioritizes gaming traffic
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Legion;