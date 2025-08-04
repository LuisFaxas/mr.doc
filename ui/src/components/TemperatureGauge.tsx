import React from 'react';
import { Box, Typography, LinearProgress, Stack } from '@mui/material';

interface TemperatureGaugeProps {
  cpuTemp: number;
  gpuTemp: number;
  systemTemp: number;
}

const TemperatureGauge: React.FC<TemperatureGaugeProps> = ({ cpuTemp, gpuTemp, systemTemp }) => {
  const getTemperatureColor = (temp: number, type: 'cpu' | 'gpu' | 'system') => {
    const thresholds = {
      cpu: { good: 70, warning: 85, critical: 95 },
      gpu: { good: 70, warning: 80, critical: 87 },
      system: { good: 60, warning: 75, critical: 85 },
    };

    const threshold = thresholds[type];
    if (temp < threshold.good) return 'success';
    if (temp < threshold.warning) return 'warning';
    return 'error';
  };

  const normalizeTemperature = (temp: number, max: number = 100) => {
    return Math.min((temp / max) * 100, 100);
  };

  const components = [
    { label: 'CPU Temperature', value: cpuTemp, type: 'cpu' as const },
    { label: 'GPU Temperature', value: gpuTemp, type: 'gpu' as const },
    { label: 'System Temperature', value: systemTemp, type: 'system' as const },
  ];

  return (
    <Stack spacing={3}>
      {components.map((component) => (
        <Box key={component.label}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2">{component.label}</Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: `${getTemperatureColor(component.value, component.type)}.main`,
              }}
            >
              {component.value}°C
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={normalizeTemperature(component.value)}
            color={getTemperatureColor(component.value, component.type)}
            sx={{
              height: 8,
              borderRadius: 1,
              bgcolor: 'background.paper',
            }}
          />
        </Box>
      ))}
    </Stack>
  );
};

export default TemperatureGauge;