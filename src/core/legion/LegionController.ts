import { EventEmitter } from 'events';
import { Logger } from '../utils/Logger';
import { WMICollector } from '../../collectors/windows/wmi/WMICollector';
import { FanInfo } from '../../types';

export interface LegionProfile {
  name: string;
  performanceMode: 'quiet' | 'balanced' | 'performance';
  fanMode: 'auto' | 'custom';
  fanCurves?: FanCurve[];
  hybridMode: 'off' | 'auto' | 'igpu-only';
  rapidCharge: boolean;
  batteryConservation: boolean;
  overDrive: boolean;
  rgbProfile?: RGBProfile;
}

export interface FanCurve {
  temperature: number;
  cpuFanSpeed: number;
  gpuFanSpeed: number;
}

export interface RGBProfile {
  enabled: boolean;
  mode: 'static' | 'breathing' | 'rainbow' | 'wave';
  brightness: number;
  speed: number;
  color?: { r: number; g: number; b: number };
}

export interface ThermalState {
  cpuTemp: number;
  gpuTemp: number;
  systemTemp: number;
  cpuFanSpeed: number;
  gpuFanSpeed: number;
  thermalMode: string;
}

export class LegionController extends EventEmitter {
  private logger: Logger;
  private wmiCollector: WMICollector;
  private currentProfile: LegionProfile;
  private thermalMonitorInterval: NodeJS.Timeout | null = null;
  private isInitialized: boolean = false;

  private defaultProfiles: Map<string, LegionProfile> = new Map([
    ['quiet', {
      name: 'Quiet',
      performanceMode: 'quiet',
      fanMode: 'auto',
      hybridMode: 'igpu-only',
      rapidCharge: false,
      batteryConservation: true,
      overDrive: false
    }],
    ['balanced', {
      name: 'Balanced',
      performanceMode: 'balanced',
      fanMode: 'auto',
      hybridMode: 'auto',
      rapidCharge: true,
      batteryConservation: false,
      overDrive: false
    }],
    ['performance', {
      name: 'Performance',
      performanceMode: 'performance',
      fanMode: 'auto',
      hybridMode: 'off',
      rapidCharge: true,
      batteryConservation: false,
      overDrive: true
    }]
  ]);

  constructor() {
    super();
    this.logger = new Logger('LegionController');
    this.wmiCollector = new WMICollector();
    this.currentProfile = this.defaultProfiles.get('balanced')!;
  }

  public async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing Legion Controller...');
      
      await this.wmiCollector.initialize();
      
      // Check if running on Legion hardware
      const isLegion = await this.checkLegionHardware();
      if (!isLegion) {
        this.logger.warn('Not running on Legion hardware. Some features may be limited.');
      }
      
      // Get current system state
      await this.syncSystemState();
      
      this.isInitialized = true;
      this.logger.info('Legion Controller initialized');
    } catch (error) {
      this.logger.error('Failed to initialize Legion Controller', error);
      throw error;
    }
  }

  public async setPerformanceMode(mode: 'quiet' | 'balanced' | 'performance'): Promise<void> {
    try {
      this.logger.info(`Setting performance mode to: ${mode}`);
      
      await this.wmiCollector.setLenovoPerformanceMode(mode);
      
      const profile = this.defaultProfiles.get(mode);
      if (profile) {
        this.currentProfile = { ...profile };
        await this.applyProfile(this.currentProfile);
      }
      
      this.emit('performance-mode-changed', mode);
      this.logger.info(`Performance mode set to: ${mode}`);
    } catch (error) {
      this.logger.error('Failed to set performance mode', error);
      throw error;
    }
  }

  public async setFanMode(mode: 'auto' | 'custom', curves?: FanCurve[]): Promise<void> {
    try {
      this.logger.info(`Setting fan mode to: ${mode}`);
      
      if (mode === 'custom' && curves) {
        await this.applyCustomFanCurves(curves);
      } else {
        await this.setAutoFanMode();
      }
      
      this.currentProfile.fanMode = mode;
      if (curves) {
        this.currentProfile.fanCurves = curves;
      }
      
      this.emit('fan-mode-changed', { mode, curves });
    } catch (error) {
      this.logger.error('Failed to set fan mode', error);
      throw error;
    }
  }

  public async setHybridMode(mode: 'off' | 'auto' | 'igpu-only'): Promise<void> {
    try {
      this.logger.info(`Setting hybrid mode to: ${mode}`);
      
      // This would require Lenovo's specific API or driver interaction
      // For now, we'll use WMI if available
      const script = `
        try {
          $mode = Get-WmiObject -Namespace root\\WMI -Class LENOVO_GAMEZONE_DATA -ErrorAction Stop
          $modeValue = ${mode === 'off' ? '0' : mode === 'auto' ? '1' : '2'}
          $mode.HybridMode = $modeValue
          $mode.Put()
          "Success"
        } catch {
          throw $_
        }
      `;
      
      // Note: This is a placeholder - actual implementation would use proper Legion APIs
      this.logger.warn('Hybrid mode switching requires system restart to take effect');
      
      this.currentProfile.hybridMode = mode;
      this.emit('hybrid-mode-changed', mode);
    } catch (error) {
      this.logger.error('Failed to set hybrid mode', error);
      throw error;
    }
  }

  public async setBatteryMode(conservation: boolean, rapidCharge: boolean): Promise<void> {
    try {
      this.logger.info(`Setting battery mode - Conservation: ${conservation}, Rapid Charge: ${rapidCharge}`);
      
      // Battery conservation mode (limits charge to 60-80%)
      if (conservation && rapidCharge) {
        throw new Error('Cannot enable both conservation and rapid charge modes');
      }
      
      // This would use Lenovo's battery management API
      // Placeholder implementation
      this.currentProfile.batteryConservation = conservation;
      this.currentProfile.rapidCharge = rapidCharge;
      
      this.emit('battery-mode-changed', { conservation, rapidCharge });
    } catch (error) {
      this.logger.error('Failed to set battery mode', error);
      throw error;
    }
  }

  public async setRGBProfile(profile: RGBProfile): Promise<void> {
    try {
      this.logger.info('Setting RGB profile...');
      
      // This would interface with Legion's RGB controller
      // Placeholder for now
      this.currentProfile.rgbProfile = profile;
      
      this.emit('rgb-profile-changed', profile);
    } catch (error) {
      this.logger.error('Failed to set RGB profile', error);
      throw error;
    }
  }

  public async getThermalState(): Promise<ThermalState> {
    try {
      const systemInfo = await this.wmiCollector.getSystemTemperatures();
      const fanInfo = await this.wmiCollector.getFanInfo();
      const performanceMode = await this.wmiCollector.getLenovoPerformanceMode();
      
      return {
        cpuTemp: systemInfo.cpuTemp || 0,
        gpuTemp: systemInfo.gpuTemp || 0,
        systemTemp: systemInfo.systemTemp || 0,
        cpuFanSpeed: fanInfo[0]?.speed || 0,
        gpuFanSpeed: fanInfo[1]?.speed || 0,
        thermalMode: performanceMode
      };
    } catch (error) {
      this.logger.error('Failed to get thermal state', error);
      throw error;
    }
  }

  public startThermalMonitoring(interval: number = 2000): void {
    if (this.thermalMonitorInterval) {
      return;
    }
    
    this.thermalMonitorInterval = setInterval(async () => {
      try {
        const thermalState = await this.getThermalState();
        this.emit('thermal-update', thermalState);
        
        // Check for thermal issues
        if (thermalState.cpuTemp > 90 || thermalState.gpuTemp > 85) {
          this.emit('thermal-warning', {
            cpu: thermalState.cpuTemp,
            gpu: thermalState.gpuTemp
          });
        }
      } catch (error) {
        this.logger.error('Thermal monitoring error', error);
      }
    }, interval);
  }

  public stopThermalMonitoring(): void {
    if (this.thermalMonitorInterval) {
      clearInterval(this.thermalMonitorInterval);
      this.thermalMonitorInterval = null;
    }
  }

  public getCurrentProfile(): LegionProfile {
    return { ...this.currentProfile };
  }

  public async saveProfile(name: string, profile: LegionProfile): Promise<void> {
    try {
      // Save custom profile to configuration
      // This would integrate with ConfigManager
      this.logger.info(`Saving profile: ${name}`);
      this.emit('profile-saved', { name, profile });
    } catch (error) {
      this.logger.error('Failed to save profile', error);
      throw error;
    }
  }

  public async loadProfile(name: string): Promise<void> {
    try {
      const profile = this.defaultProfiles.get(name);
      if (!profile) {
        throw new Error(`Profile ${name} not found`);
      }
      
      await this.applyProfile(profile);
      this.currentProfile = { ...profile };
      
      this.emit('profile-loaded', name);
    } catch (error) {
      this.logger.error('Failed to load profile', error);
      throw error;
    }
  }

  private async checkLegionHardware(): Promise<boolean> {
    try {
      // Check for Legion-specific WMI classes
      const script = `
        try {
          Get-WmiObject -Namespace root\\WMI -Class LENOVO_GAMEZONE_DATA -ErrorAction Stop
          $true
        } catch {
          $false
        }
      `;
      
      // This is a simplified check
      return true; // Assume Legion for now
    } catch (error) {
      return false;
    }
  }

  private async syncSystemState(): Promise<void> {
    try {
      const mode = await this.wmiCollector.getLenovoPerformanceMode();
      const profile = this.defaultProfiles.get(mode);
      if (profile) {
        this.currentProfile = { ...profile };
      }
    } catch (error) {
      this.logger.warn('Could not sync system state', error);
    }
  }

  private async applyProfile(profile: LegionProfile): Promise<void> {
    // Apply all profile settings
    await this.setPerformanceMode(profile.performanceMode);
    
    if (profile.fanMode === 'custom' && profile.fanCurves) {
      await this.setFanMode('custom', profile.fanCurves);
    }
    
    // Apply other settings
    // Note: Some settings like hybrid mode require restart
  }

  private async applyCustomFanCurves(curves: FanCurve[]): Promise<void> {
    // This would interface with EC or ACPI to set custom fan curves
    // Placeholder for now
    this.logger.info('Applying custom fan curves...');
    
    // Sort curves by temperature
    curves.sort((a, b) => a.temperature - b.temperature);
    
    // Validate curves
    for (const curve of curves) {
      if (curve.cpuFanSpeed < 0 || curve.cpuFanSpeed > 100) {
        throw new Error('Invalid CPU fan speed');
      }
      if (curve.gpuFanSpeed < 0 || curve.gpuFanSpeed > 100) {
        throw new Error('Invalid GPU fan speed');
      }
    }
  }

  private async setAutoFanMode(): Promise<void> {
    // Reset to automatic fan control
    this.logger.info('Setting automatic fan mode...');
  }

  public async shutdown(): Promise<void> {
    this.stopThermalMonitoring();
    this.removeAllListeners();
    this.logger.info('Legion Controller shut down');
  }
}