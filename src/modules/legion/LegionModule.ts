import { DiagnosticModule } from '../../core/engine/ModuleManager';
import { DiagnosticResult } from '../../types';
import { Logger } from '../../core/utils/Logger';
import { LegionController, ThermalState } from '../../core/legion/LegionController';

export class LegionModule implements DiagnosticModule {
  public name: string = 'legion';
  public version: string = '1.0.0';
  
  private logger: Logger;
  private legionController: LegionController;
  private lastThermalState: ThermalState | null = null;

  constructor() {
    this.logger = new Logger('LegionModule');
    this.legionController = new LegionController();
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Legion Module...');
    
    await this.legionController.initialize();
    
    // Set up event listeners
    this.legionController.on('thermal-warning', (temps) => {
      this.logger.warn('Thermal warning detected', temps);
    });
    
    this.legionController.on('thermal-update', (state) => {
      this.lastThermalState = state;
    });
    
    this.logger.info('Legion Module initialized');
  }

  public async start(): Promise<void> {
    this.logger.info('Starting Legion Module...');
    
    // Start thermal monitoring
    this.legionController.startThermalMonitoring();
    
    this.logger.info('Legion Module started');
  }

  public async stop(): Promise<void> {
    this.logger.info('Stopping Legion Module...');
    
    this.legionController.stopThermalMonitoring();
    
    this.logger.info('Legion Module stopped');
  }

  public async diagnose(): Promise<DiagnosticResult[]> {
    const results: DiagnosticResult[] = [];
    
    try {
      // Get current thermal state
      const thermalState = await this.legionController.getThermalState();
      
      // Check thermal conditions
      if (thermalState.cpuTemp > 90) {
        results.push({
          timestamp: new Date(),
          category: 'thermal',
          severity: 'critical',
          component: 'Legion Cooling',
          message: 'CPU temperature critical in Legion system',
          details: {
            cpuTemp: thermalState.cpuTemp,
            cpuFanSpeed: thermalState.cpuFanSpeed,
            thermalMode: thermalState.thermalMode
          },
          recommendation: 'Switch to Performance mode for maximum cooling or clean the vapor chamber cooling system'
        });
      }
      
      if (thermalState.gpuTemp > 87) {
        results.push({
          timestamp: new Date(),
          category: 'thermal',
          severity: 'warning',
          component: 'Legion Cooling',
          message: 'GPU temperature elevated',
          details: {
            gpuTemp: thermalState.gpuTemp,
            gpuFanSpeed: thermalState.gpuFanSpeed
          },
          recommendation: 'Consider custom fan curves or reducing GPU power limit'
        });
      }
      
      // Check fan speeds
      if (thermalState.cpuFanSpeed < 1000 && thermalState.cpuTemp > 70) {
        results.push({
          timestamp: new Date(),
          category: 'thermal',
          severity: 'error',
          component: 'Legion Cooling',
          message: 'CPU fan speed too low for temperature',
          details: {
            cpuFanSpeed: thermalState.cpuFanSpeed,
            cpuTemp: thermalState.cpuTemp
          },
          recommendation: 'Check fan operation and consider switching thermal modes'
        });
      }
      
      // Check thermal mode appropriateness
      const profile = this.legionController.getCurrentProfile();
      if (profile.performanceMode === 'quiet' && (thermalState.cpuTemp > 85 || thermalState.gpuTemp > 80)) {
        results.push({
          timestamp: new Date(),
          category: 'performance',
          severity: 'warning',
          component: 'Legion Profile',
          message: 'Quiet mode may be causing thermal throttling',
          details: {
            mode: profile.performanceMode,
            cpuTemp: thermalState.cpuTemp,
            gpuTemp: thermalState.gpuTemp
          },
          recommendation: 'Switch to Balanced or Performance mode for better thermal management'
        });
      }
      
      // Battery optimization check
      if (profile.rapidCharge && profile.batteryConservation) {
        results.push({
          timestamp: new Date(),
          category: 'power',
          severity: 'error',
          component: 'Legion Battery',
          message: 'Conflicting battery settings detected',
          details: {
            rapidCharge: profile.rapidCharge,
            conservation: profile.batteryConservation
          },
          recommendation: 'Choose either Rapid Charge or Battery Conservation, not both'
        });
      }
      
    } catch (error) {
      this.logger.error('Failed to diagnose Legion system', error);
      results.push({
        timestamp: new Date(),
        category: 'hardware',
        severity: 'error',
        component: 'Legion Module',
        message: 'Failed to retrieve Legion diagnostics',
        details: { error: error instanceof Error ? error.message : 'Unknown error' }
      });
    }
    
    return results;
  }

  public async cleanup(): Promise<void> {
    await this.stop();
    await this.legionController.shutdown();
    this.logger.info('Legion Module cleaned up');
  }

  // Public methods for external control
  public async setPerformanceMode(mode: 'quiet' | 'balanced' | 'performance'): Promise<void> {
    await this.legionController.setPerformanceMode(mode);
  }

  public async setFanMode(mode: 'auto' | 'custom', curves?: any[]): Promise<void> {
    await this.legionController.setFanMode(mode, curves);
  }

  public async setHybridMode(mode: 'off' | 'auto' | 'igpu-only'): Promise<void> {
    await this.legionController.setHybridMode(mode);
  }

  public async setBatteryMode(conservation: boolean, rapidCharge: boolean): Promise<void> {
    await this.legionController.setBatteryMode(conservation, rapidCharge);
  }

  public getLegionController(): LegionController {
    return this.legionController;
  }
}