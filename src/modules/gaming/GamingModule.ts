import { DiagnosticModule } from '../../core/engine/ModuleManager';
import { DiagnosticResult, GameProfile, GameSettings } from '../../types';
import { Logger } from '../../core/utils/Logger';
import { NVIDIACollector } from '../../collectors/nvidia/NVIDIACollector';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);
const fsAsync = fs.promises;

export class GamingModule implements DiagnosticModule {
  public name: string = 'gaming';
  public version: string = '1.0.0';
  
  private logger: Logger;
  private nvidiaCollector: NVIDIACollector;
  private gameProfiles: Map<string, GameProfile>;
  private activeGame: string | null = null;
  private monitoringInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.logger = new Logger('GamingModule');
    this.nvidiaCollector = new NVIDIACollector();
    this.gameProfiles = new Map();
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Gaming Module...');
    
    await this.nvidiaCollector.initialize();
    await this.loadGameProfiles();
    await this.scanForGames();
    
    this.logger.info('Gaming Module initialized');
  }

  public async start(): Promise<void> {
    this.logger.info('Starting Gaming Module...');
    
    // Start monitoring for running games
    this.startGameMonitoring();
    
    this.logger.info('Gaming Module started');
  }

  public async stop(): Promise<void> {
    this.logger.info('Stopping Gaming Module...');
    
    this.stopGameMonitoring();
    
    this.logger.info('Gaming Module stopped');
  }

  public async diagnose(): Promise<DiagnosticResult[]> {
    const results: DiagnosticResult[] = [];
    
    // Check NVIDIA features
    const dlssSupport = await this.nvidiaCollector.getDLSSSupport();
    const frameGenSupport = await this.nvidiaCollector.getFrameGenerationSupport();
    
    if (!dlssSupport) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'info',
        component: 'Gaming',
        message: 'DLSS not supported on current GPU',
        details: { gpu: 'Check GPU compatibility' }
      });
    }
    
    // Check for common gaming issues
    const gpuInfo = await this.nvidiaCollector.getGPUInfo();
    if (gpuInfo) {
      // Check GPU driver
      if (!gpuInfo.name.includes('RTX 40')) {
        results.push({
          timestamp: new Date(),
          category: 'hardware',
          severity: 'warning',
          component: 'Gaming',
          message: 'GPU may not support all latest features',
          details: { gpu: gpuInfo.name },
          recommendation: 'Consider upgrading to RTX 40 series for DLSS 3 and Frame Generation'
        });
      }
      
      // Check VRAM usage
      if (gpuInfo.memoryUsed / gpuInfo.memoryTotal > 0.9) {
        results.push({
          timestamp: new Date(),
          category: 'performance',
          severity: 'warning',
          component: 'Gaming',
          message: 'High VRAM usage detected',
          details: {
            used: gpuInfo.memoryUsed,
            total: gpuInfo.memoryTotal
          },
          recommendation: 'Lower texture quality or resolution in games'
        });
      }
    }
    
    // Check Windows Game Mode
    const gameModeEnabled = await this.checkGameMode();
    if (!gameModeEnabled) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'info',
        component: 'Gaming',
        message: 'Windows Game Mode is disabled',
        details: {},
        recommendation: 'Enable Game Mode in Windows Settings for better gaming performance'
      });
    }
    
    // Check for background processes
    const backgroundProcesses = await this.checkBackgroundProcesses();
    if (backgroundProcesses.length > 0) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'warning',
        component: 'Gaming',
        message: 'Resource-intensive background processes detected',
        details: { processes: backgroundProcesses },
        recommendation: 'Close unnecessary applications before gaming'
      });
    }
    
    return results;
  }

  public async cleanup(): Promise<void> {
    await this.stop();
    await this.saveGameProfiles();
    this.logger.info('Gaming Module cleaned up');
  }

  public async scanForGames(): Promise<void> {
    this.logger.info('Scanning for installed games...');
    
    // Scan common game locations
    const gamePaths = [
      'C:\\Program Files (x86)\\Steam\\steamapps\\common',
      'C:\\Program Files\\Epic Games',
      'C:\\Program Files (x86)\\Origin Games',
      'C:\\Games',
      'D:\\Games',
      'D:\\SteamLibrary\\steamapps\\common'
    ];
    
    for (const gamePath of gamePaths) {
      try {
        if (fs.existsSync(gamePath)) {
          await this.scanDirectory(gamePath);
        }
      } catch (error) {
        this.logger.debug(`Could not scan ${gamePath}:`, error);
      }
    }
    
    this.logger.info(`Found ${this.gameProfiles.size} games`);
  }

  private async scanDirectory(directory: string): Promise<void> {
    try {
      const entries = await fsAsync.readdir(directory, { withFileTypes: true });
      
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const gamePath = path.join(directory, entry.name);
          const exeFiles = await this.findExecutables(gamePath);
          
          for (const exe of exeFiles) {
            // Simple heuristic: if folder has an .exe with similar name, it's likely a game
            if (exe.toLowerCase().includes(entry.name.toLowerCase().replace(/\s+/g, ''))) {
              const profile: GameProfile = {
                id: path.basename(exe, '.exe'),
                name: entry.name,
                executable: exe,
                settings: {
                  dlss: 'quality',
                  frameGeneration: false,
                  reflex: true,
                  rayTracing: false,
                  vsync: false,
                  targetFps: 60,
                  resolution: { width: 2560, height: 1600 }
                },
                performance: {
                  avgFps: 0,
                  minFps: 0,
                  maxFps: 0,
                  frameTime: 0,
                  gpuUsage: 0,
                  cpuUsage: 0,
                  vramUsage: 0,
                  temperature: { cpu: 0, gpu: 0 }
                }
              };
              
              this.gameProfiles.set(profile.id, profile);
            }
          }
        }
      }
    } catch (error) {
      this.logger.debug(`Error scanning directory ${directory}:`, error);
    }
  }

  private async findExecutables(directory: string): Promise<string[]> {
    const executables: string[] = [];
    
    try {
      const entries = await fsAsync.readdir(directory, { withFileTypes: true });
      
      for (const entry of entries) {
        if (entry.isFile() && entry.name.endsWith('.exe')) {
          executables.push(path.join(directory, entry.name));
        }
      }
    } catch (error) {
      // Ignore errors
    }
    
    return executables;
  }

  private startGameMonitoring(): void {
    this.monitoringInterval = setInterval(async () => {
      await this.checkRunningGames();
    }, 5000); // Check every 5 seconds
  }

  private stopGameMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  private async checkRunningGames(): Promise<void> {
    try {
      const { stdout } = await execAsync('tasklist /FO CSV');
      const processes = stdout.split('\n').slice(1); // Skip header
      
      let gameFound = false;
      for (const [id, profile] of this.gameProfiles) {
        const exeName = path.basename(profile.executable);
        if (processes.some(line => line.includes(exeName))) {
          if (this.activeGame !== id) {
            this.logger.info(`Game detected: ${profile.name}`);
            this.activeGame = id;
            await this.optimizeForGame(profile);
          }
          gameFound = true;
          break;
        }
      }
      
      if (!gameFound && this.activeGame) {
        this.logger.info('Game closed, restoring normal settings');
        this.activeGame = null;
        await this.restoreNormalSettings();
      }
    } catch (error) {
      this.logger.error('Error checking running games:', error);
    }
  }

  private async optimizeForGame(profile: GameProfile): Promise<void> {
    this.logger.info(`Optimizing system for ${profile.name}`);
    
    // Set Windows to High Performance mode
    await this.setHighPerformanceMode();
    
    // Disable unnecessary services
    await this.optimizeServices();
    
    // Set GPU to maximum performance
    if (profile.settings.dlss !== 'off') {
      this.logger.info(`DLSS set to ${profile.settings.dlss} mode`);
    }
    
    // Emit event for other modules
    this.emit('game-started', profile);
  }

  private async restoreNormalSettings(): Promise<void> {
    // Restore balanced power mode
    await this.setBalancedMode();
    
    // Re-enable services
    await this.restoreServices();
    
    this.emit('game-stopped');
  }

  private async setHighPerformanceMode(): Promise<void> {
    try {
      await execAsync('powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c');
      this.logger.info('Set Windows to High Performance mode');
    } catch (error) {
      this.logger.error('Failed to set high performance mode:', error);
    }
  }

  private async setBalancedMode(): Promise<void> {
    try {
      await execAsync('powercfg /setactive 381b4222-f694-41f0-9685-ff5bb260df2e');
      this.logger.info('Set Windows to Balanced mode');
    } catch (error) {
      this.logger.error('Failed to set balanced mode:', error);
    }
  }

  private async optimizeServices(): Promise<void> {
    // This is a placeholder - in production, we'd carefully disable only safe services
    this.logger.info('Optimizing background services for gaming');
  }

  private async restoreServices(): Promise<void> {
    this.logger.info('Restoring normal services');
  }

  private async checkGameMode(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('reg query "HKCU\\Software\\Microsoft\\GameBar" /v AutoGameModeEnabled');
      return stdout.includes('0x1');
    } catch (error) {
      return false;
    }
  }

  private async checkBackgroundProcesses(): Promise<string[]> {
    const heavyProcesses: string[] = [];
    
    try {
      const { stdout } = await execAsync('wmic process get Name,WorkingSetSize /format:csv');
      const lines = stdout.split('\n').slice(2); // Skip headers
      
      for (const line of lines) {
        const parts = line.split(',');
        if (parts.length >= 3) {
          const name = parts[1];
          const memory = parseInt(parts[2]);
          
          // Flag processes using more than 500MB
          if (memory > 500 * 1024 * 1024) {
            if (!this.isSystemProcess(name)) {
              heavyProcesses.push(name);
            }
          }
        }
      }
    } catch (error) {
      this.logger.error('Error checking background processes:', error);
    }
    
    return heavyProcesses;
  }

  private isSystemProcess(name: string): boolean {
    const systemProcesses = [
      'System', 'svchost.exe', 'services.exe', 'lsass.exe',
      'csrss.exe', 'winlogon.exe', 'explorer.exe', 'dwm.exe'
    ];
    return systemProcesses.includes(name);
  }

  private async loadGameProfiles(): Promise<void> {
    try {
      const profilePath = path.join(process.cwd(), 'data', 'gameProfiles.json');
      if (fs.existsSync(profilePath)) {
        const data = await fsAsync.readFile(profilePath, 'utf8');
        const profiles = JSON.parse(data);
        
        for (const profile of profiles) {
          this.gameProfiles.set(profile.id, profile);
        }
      }
    } catch (error) {
      this.logger.error('Failed to load game profiles:', error);
    }
  }

  private async saveGameProfiles(): Promise<void> {
    try {
      const profilePath = path.join(process.cwd(), 'data', 'gameProfiles.json');
      const profiles = Array.from(this.gameProfiles.values());
      
      await fsAsync.writeFile(profilePath, JSON.stringify(profiles, null, 2));
    } catch (error) {
      this.logger.error('Failed to save game profiles:', error);
    }
  }

  // Event emitter methods (simplified)
  private emit(event: string, data?: any): void {
    // In a real implementation, this would use EventEmitter
    this.logger.info(`Event: ${event}`, data);
  }

  public getGameProfiles(): GameProfile[] {
    return Array.from(this.gameProfiles.values());
  }

  public getActiveGame(): GameProfile | null {
    if (this.activeGame) {
      return this.gameProfiles.get(this.activeGame) || null;
    }
    return null;
  }

  public async optimizeGameSettings(gameId: string, settings: Partial<GameSettings>): Promise<void> {
    const profile = this.gameProfiles.get(gameId);
    if (profile) {
      profile.settings = { ...profile.settings, ...settings };
      await this.saveGameProfiles();
      this.logger.info(`Updated settings for ${profile.name}`);
    }
  }
}