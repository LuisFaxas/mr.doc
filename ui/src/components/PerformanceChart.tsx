import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useAppSelector } from '../store/hooks';
import { Box } from '@mui/material';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const PerformanceChart: React.FC = () => {
  const { realtimeData } = useAppSelector((state) => state.system);
  const [dataPoints, setDataPoints] = useState<{
    labels: string[];
    cpu: number[];
    gpu: number[];
    memory: number[];
  }>({
    labels: [],
    cpu: [],
    gpu: [],
    memory: [],
  });

  useEffect(() => {
    if (realtimeData?.cpu || realtimeData?.gpu || realtimeData?.memory) {
      setDataPoints((prev) => {
        const now = new Date().toLocaleTimeString();
        const newLabels = [...prev.labels, now].slice(-20);
        const newCpu = [...prev.cpu, realtimeData?.cpu?.load || 0].slice(-20);
        const newGpu = [...prev.gpu, realtimeData?.gpu?.load || 0].slice(-20);
        const newMemory = [...prev.memory, realtimeData?.memory?.percent || 0].slice(-20);

        return {
          labels: newLabels,
          cpu: newCpu,
          gpu: newGpu,
          memory: newMemory,
        };
      });
    }
  }, [realtimeData]);

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#ffffff',
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#ffffff',
        },
      },
      y: {
        min: 0,
        max: 100,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#ffffff',
          callback: function (value) {
            return value + '%';
          },
        },
      },
    },
  };

  const data = {
    labels: dataPoints.labels,
    datasets: [
      {
        label: 'CPU',
        data: dataPoints.cpu,
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        borderWidth: 2,
        tension: 0.4,
      },
      {
        label: 'GPU',
        data: dataPoints.gpu,
        borderColor: '#ff4081',
        backgroundColor: 'rgba(255, 64, 129, 0.1)',
        borderWidth: 2,
        tension: 0.4,
      },
      {
        label: 'Memory',
        data: dataPoints.memory,
        borderColor: '#00b4d8',
        backgroundColor: 'rgba(0, 180, 216, 0.1)',
        borderWidth: 2,
        tension: 0.4,
      },
    ],
  };

  return (
    <Box sx={{ height: 300 }}>
      <Line options={options} data={data} />
    </Box>
  );
};

export default PerformanceChart;