import React from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
} from '@mui/material';
import { useAppSelector } from '../store/hooks';

const SystemMetrics: React.FC = () => {
  const { info } = useAppSelector((state) => state.system);

  if (!info) {
    return null;
  }

  const metrics = [
    {
      category: 'CPU',
      items: [
        { label: 'Model', value: info.cpu.model },
        { label: 'Cores', value: `${info.cpu.physicalCores} (${info.cpu.performanceCores}P + ${info.cpu.efficiencyCores}E)` },
        { label: 'Threads', value: info.cpu.threads },
        { label: 'Base Clock', value: `${info.cpu.speed} MHz` },
        { label: 'Max Clock', value: `${info.cpu.maxSpeed} MHz` },
        { label: 'Cache', value: `L1: ${info.cpu.cache.l1}KB, L2: ${info.cpu.cache.l2}KB, L3: ${info.cpu.cache.l3}KB` },
      ],
    },
    {
      category: 'GPU',
      items: [
        { label: 'Model', value: info.gpu.model },
        { label: 'VRAM', value: `${(info.gpu.vram / 1024 / 1024 / 1024).toFixed(0)} GB` },
        { label: 'Core Clock', value: `${info.gpu.clockSpeed} MHz` },
        { label: 'Memory Clock', value: `${info.gpu.memoryClockSpeed} MHz` },
        { label: 'Power Limit', value: `${info.gpu.powerLimit} W` },
        { label: 'Features', value: 'DLSS 3, RT Cores, Frame Generation' },
      ],
    },
    {
      category: 'Memory',
      items: [
        { label: 'Total', value: `${(info.memory.total / 1024 / 1024 / 1024).toFixed(0)} GB` },
        { label: 'Type', value: info.memory.type },
        { label: 'Speed', value: `${info.memory.speed} MHz` },
        { label: 'Channels', value: info.memory.channels },
        { label: 'Modules', value: info.memory.modules.length },
      ],
    },
    {
      category: 'System',
      items: [
        { label: 'OS', value: `Windows ${info.os.version}` },
        { label: 'Build', value: info.os.build },
        { label: 'Architecture', value: info.os.architecture },
        { label: 'Hostname', value: info.os.hostname },
        { label: 'Uptime', value: `${Math.floor(info.os.uptime / 3600)} hours` },
      ],
    },
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        System Information
      </Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell>Property</TableCell>
              <TableCell>Value</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {metrics.map((category) =>
              category.items.map((item, index) => (
                <TableRow key={`${category.category}-${index}`}>
                  {index === 0 && (
                    <TableCell rowSpan={category.items.length} sx={{ fontWeight: 600 }}>
                      {category.category}
                    </TableCell>
                  )}
                  <TableCell>{item.label}</TableCell>
                  <TableCell>{item.value}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default SystemMetrics;