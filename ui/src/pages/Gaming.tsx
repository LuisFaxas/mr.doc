import React from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  IconButton,
  LinearProgress,
  Tooltip,
} from '@mui/material';
import {
  SportsEsports,
  Speed,
  GraphicEq,
  Settings,
  PlayArrow,
  Stop,
  Tune,
  Monitor,
  Info,
} from '@mui/icons-material';
import { useAppSelector } from '../store/hooks';

interface GameProfile {
  id: string;
  name: string;
  executable: string;
  lastPlayed: string;
  settings: {
    dlss: 'off' | 'quality' | 'balanced' | 'performance';
    rayTracing: boolean;
    targetFps: number;
  };
}

const Gaming: React.FC = () => {
  const { info } = useAppSelector((state) => state.system);

  // Mock game profiles
  const gameProfiles: GameProfile[] = [
    {
      id: '1',
      name: 'Cyberpunk 2077',
      executable: 'Cyberpunk2077.exe',
      lastPlayed: '2 hours ago',
      settings: {
        dlss: 'quality',
        rayTracing: true,
        targetFps: 60,
      },
    },
    {
      id: '2',
      name: 'Call of Duty: MW3',
      executable: 'cod.exe',
      lastPlayed: 'Yesterday',
      settings: {
        dlss: 'performance',
        rayTracing: false,
        targetFps: 120,
      },
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Gaming Optimization
      </Typography>

      <Grid container spacing={3}>
        {/* GPU Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Speed sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">GPU Performance</Typography>
              <Tooltip title="Real-time monitoring of your RTX 4090's performance. GPU Load shows how hard your graphics card is working. VRAM Usage indicates how much graphics memory is being used." arrow>
                <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  GPU Load
                </Typography>
                <Typography variant="h4">{info?.gpu?.load || 0}%</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  VRAM Usage
                </Typography>
                <Typography variant="h4">
                  {info?.gpu ? Math.round((info.gpu.vramUsed / info.gpu.vram) * 100) : 0}%
                </Typography>
              </Grid>
            </Grid>

            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>
                GPU Clock: {info?.gpu?.clockSpeed || 0} MHz
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(info?.gpu?.clockSpeed || 0) / 20}
                sx={{ height: 8, borderRadius: 1 }}
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>
                Power Draw: {info?.gpu?.powerDraw || 0}W / {info?.gpu?.powerLimit || 175}W
              </Typography>
              <LinearProgress
                variant="determinate"
                value={((info?.gpu?.powerDraw || 0) / (info?.gpu?.powerLimit || 175)) * 100}
                color="warning"
                sx={{ height: 8, borderRadius: 1 }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* NVIDIA Features */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <GraphicEq sx={{ mr: 1, color: 'success.main' }} />
              <Typography variant="h6">NVIDIA RTX Features</Typography>
            </Box>

            <List>
              <ListItem>
                <Tooltip title="DLSS 3 uses AI to generate additional frames, potentially doubling or tripling your frame rate with minimal quality loss. Perfect for 4K gaming.">
                  <ListItemText
                    primary="DLSS 3"
                    secondary="AI-powered performance boost"
                  />
                </Tooltip>
                <ListItemSecondaryAction>
                  <Chip label="Available" color="success" size="small" />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <Tooltip title="Frame Generation creates entirely new frames between rendered frames using AI. This can make 60 FPS feel like 120+ FPS, especially effective in CPU-limited scenarios.">
                  <ListItemText
                    primary="Frame Generation"
                    secondary="Doubles frame rate with AI"
                  />
                </Tooltip>
                <ListItemSecondaryAction>
                  <Chip label="Supported" color="success" size="small" />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <Tooltip title="Ray Tracing simulates realistic lighting, reflections, and shadows. Your RTX 4090's 3rd gen RT cores can handle ray tracing with minimal performance impact.">
                  <ListItemText
                    primary="Ray Tracing"
                    secondary="3rd Gen RT Cores"
                  />
                </Tooltip>
                <ListItemSecondaryAction>
                  <Chip label="Ready" color="success" size="small" />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <Tooltip title="NVIDIA Reflex reduces the delay between clicking your mouse and seeing the action on screen. Essential for competitive gaming where milliseconds matter.">
                  <ListItemText
                    primary="NVIDIA Reflex"
                    secondary="Reduced input latency"
                  />
                </Tooltip>
                <ListItemSecondaryAction>
                  <Chip label="Enabled" color="success" size="small" />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Game Profiles */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <SportsEsports sx={{ mr: 1, color: 'secondary.main' }} />
              <Typography variant="h6">Game Profiles</Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<PlayArrow />}
                sx={{ ml: 'auto' }}
              >
                Scan for Games
              </Button>
            </Box>

            <Grid container spacing={2}>
              {gameProfiles.map((game) => (
                <Grid item xs={12} md={6} key={game.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {game.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Last played: {game.lastPlayed}
                      </Typography>

                      <Box sx={{ mt: 2 }}>
                        <Chip
                          label={`DLSS: ${game.settings.dlss}`}
                          size="small"
                          sx={{ mr: 1 }}
                        />
                        <Chip
                          label={game.settings.rayTracing ? 'RT ON' : 'RT OFF'}
                          size="small"
                          color={game.settings.rayTracing ? 'success' : 'default'}
                          sx={{ mr: 1 }}
                        />
                        <Chip
                          label={`Target: ${game.settings.targetFps} FPS`}
                          size="small"
                        />
                      </Box>
                    </CardContent>
                    <CardActions>
                      <Button size="small" startIcon={<PlayArrow />}>
                        Launch
                      </Button>
                      <Button size="small" startIcon={<Tune />}>
                        Optimize
                      </Button>
                      <IconButton size="small" sx={{ ml: 'auto' }}>
                        <Settings />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Global Settings */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Global Gaming Settings
              </Typography>
              <Tooltip title="These settings apply to all games. Each option is designed to maximize gaming performance and reduce input lag." arrow>
                <Info sx={{ ml: 'auto', fontSize: 16, color: 'text.secondary' }} />
              </Tooltip>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Auto-detect games"
                />
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Optimize on launch"
                />
                <FormControlLabel
                  control={<Switch />}
                  label="Performance overlay"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Tooltip title="Hardware-accelerated GPU scheduling allows your RTX 4090 to manage its own memory, reducing CPU overhead and improving performance.">
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label="GPU scheduling"
                  />
                </Tooltip>
                <Tooltip title="Windows Game Mode prioritizes gaming performance by preventing Windows Update and notifications during gameplay.">
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label="Game Mode"
                  />
                </Tooltip>
                <FormControlLabel
                  control={<Switch />}
                  label="Disable fullscreen optimizations"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Tooltip title="Automatically suspends background applications while gaming to free up CPU and RAM resources for your game.">
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label="Background app suspension"
                  />
                </Tooltip>
                <FormControlLabel
                  control={<Switch />}
                  label="Recording buffer"
                />
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Network optimization"
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Gaming;