import { DiagnosticModule } from '../../core/engine/ModuleManager';
import { DiagnosticResult, SystemInfo } from '../../types';
import { Logger } from '../../core/utils/Logger';
import { DataCollector } from '../../core/engine/DataCollector';

export class HardwareModule implements DiagnosticModule {
  public name: string = 'hardware';
  public version: string = '1.0.0';
  
  private logger: Logger;
  private dataCollector: DataCollector;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private lastSystemInfo: SystemInfo | null = null;

  constructor() {
    this.logger = new Logger('HardwareModule');
    this.dataCollector = new DataCollector();
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Hardware Module...');
    await this.dataCollector.initialize();
    this.logger.info('Hardware Module initialized');
  }

  public async start(): Promise<void> {
    this.logger.info('Starting Hardware Module...');
    
    // Start monitoring hardware
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.updateSystemInfo();
      } catch (error) {
        this.logger.error('Hardware monitoring error', error);
      }
    }, 5000); // Update every 5 seconds
    
    // Initial scan
    await this.updateSystemInfo();
    
    this.logger.info('Hardware Module started');
  }

  public async stop(): Promise<void> {
    this.logger.info('Stopping Hardware Module...');
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    
    this.logger.info('Hardware Module stopped');
  }

  public async diagnose(): Promise<DiagnosticResult[]> {
    const results: DiagnosticResult[] = [];
    
    if (!this.lastSystemInfo) {
      await this.updateSystemInfo();
    }
    
    if (!this.lastSystemInfo) {
      throw new Error('Unable to collect system information');
    }
    
    // CPU diagnostics
    const cpuResults = this.diagnoseCPU(this.lastSystemInfo);
    results.push(...cpuResults);
    
    // GPU diagnostics
    const gpuResults = this.diagnoseGPU(this.lastSystemInfo);
    results.push(...gpuResults);
    
    // Memory diagnostics
    const memoryResults = this.diagnoseMemory(this.lastSystemInfo);
    results.push(...memoryResults);
    
    // Storage diagnostics
    const storageResults = this.diagnoseStorage(this.lastSystemInfo);
    results.push(...storageResults);
    
    // Thermal diagnostics
    const thermalResults = this.diagnoseThermal(this.lastSystemInfo);
    results.push(...thermalResults);
    
    // Battery diagnostics (for laptop)
    const batteryResults = this.diagnoseBattery(this.lastSystemInfo);
    results.push(...batteryResults);
    
    return results;
  }

  public async cleanup(): Promise<void> {
    await this.stop();
    await this.dataCollector.shutdown();
    this.logger.info('Hardware Module cleaned up');
  }

  private async updateSystemInfo(): Promise<void> {
    try {
      this.lastSystemInfo = await this.dataCollector.collectSystemInfo();
    } catch (error) {
      this.logger.error('Failed to update system info', error);
    }
  }

  private diagnoseCPU(info: SystemInfo): DiagnosticResult[] {
    const results: DiagnosticResult[] = [];
    const cpu = info.cpu;
    
    // Temperature check
    if (cpu.temperature > 95) {
      results.push({
        timestamp: new Date(),
        category: 'thermal',
        severity: 'critical',
        component: 'CPU',
        message: 'CPU temperature is critically high',
        details: {
          temperature: cpu.temperature,
          threshold: 95
        },
        recommendation: 'Immediately check cooling system. Consider reducing power limits or undervolting.'
      });
    } else if (cpu.temperature > 85) {
      results.push({
        timestamp: new Date(),
        category: 'thermal',
        severity: 'warning',
        component: 'CPU',
        message: 'CPU temperature is elevated',
        details: {
          temperature: cpu.temperature,
          threshold: 85
        },
        recommendation: 'Monitor cooling performance. Clean fans and vents if necessary.'
      });
    }
    
    // Load check
    if (cpu.load > 90) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'info',
        component: 'CPU',
        message: 'CPU usage is very high',
        details: {
          load: cpu.load,
          coreLoads: cpu.coreLoads
        },
        recommendation: 'Check for resource-intensive processes. Consider closing unnecessary applications.'
      });
    }
    
    // Power limit check
    if (cpu.speed < cpu.minSpeed * 1.2 && cpu.load > 50) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'warning',
        component: 'CPU',
        message: 'CPU may be power throttling',
        details: {
          currentSpeed: cpu.speed,
          minSpeed: cpu.minSpeed,
          load: cpu.load
        },
        recommendation: 'Check power settings and thermal conditions. Consider increasing power limits.'
      });
    }
    
    return results;
  }

  private diagnoseGPU(info: SystemInfo): DiagnosticResult[] {
    const results: DiagnosticResult[] = [];
    const gpu = info.gpu;
    
    // Temperature check
    if (gpu.temperature > 87) {
      results.push({
        timestamp: new Date(),
        category: 'thermal',
        severity: 'warning',
        component: 'GPU',
        message: 'GPU temperature is high',
        details: {
          temperature: gpu.temperature,
          threshold: 87
        },
        recommendation: 'Ensure adequate ventilation. Consider custom fan curve or reducing power limit.'
      });
    }
    
    // VRAM usage check
    const vramUsagePercent = (gpu.vramUsed / gpu.vram) * 100;
    if (vramUsagePercent > 95) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'critical',
        component: 'GPU',
        message: 'VRAM usage is critically high',
        details: {
          vramUsed: gpu.vramUsed,
          vramTotal: gpu.vram,
          usagePercent: vramUsagePercent
        },
        recommendation: 'Reduce texture quality, resolution, or close GPU-intensive applications.'
      });
    } else if (vramUsagePercent > 85) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'warning',
        component: 'GPU',
        message: 'VRAM usage is high',
        details: {
          vramUsed: gpu.vramUsed,
          vramTotal: gpu.vram,
          usagePercent: vramUsagePercent
        },
        recommendation: 'Monitor VRAM usage. Consider lowering texture settings if performance issues occur.'
      });
    }
    
    // Power draw check
    if (gpu.powerDraw > gpu.powerLimit * 0.95) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'info',
        component: 'GPU',
        message: 'GPU is at power limit',
        details: {
          powerDraw: gpu.powerDraw,
          powerLimit: gpu.powerLimit
        },
        recommendation: 'This is normal under heavy load. Increase power limit for more performance if thermal headroom allows.'
      });
    }
    
    return results;
  }

  private diagnoseMemory(info: SystemInfo): DiagnosticResult[] {
    const results: DiagnosticResult[] = [];
    const memory = info.memory;
    
    // Available memory check
    const availableGB = memory.available / (1024 * 1024 * 1024);
    if (availableGB < 1) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'critical',
        component: 'Memory',
        message: 'System memory is critically low',
        details: {
          available: memory.available,
          used: memory.used,
          total: memory.total
        },
        recommendation: 'Close unnecessary applications immediately. Consider upgrading RAM if this occurs frequently.'
      });
    } else if (availableGB < 2) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'warning',
        component: 'Memory',
        message: 'Available memory is low',
        details: {
          available: memory.available,
          used: memory.used,
          total: memory.total
        },
        recommendation: 'Monitor memory usage. Close background applications to free up memory.'
      });
    }
    
    // Memory speed check (DDR5-5600 expected)
    if (memory.speed < 5600 && memory.type === 'DDR5') {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'info',
        component: 'Memory',
        message: 'Memory not running at rated speed',
        details: {
          currentSpeed: memory.speed,
          expectedSpeed: 5600,
          type: memory.type
        },
        recommendation: 'Check BIOS settings for XMP/DOCP profile. Enable for optimal performance.'
      });
    }
    
    return results;
  }

  private diagnoseStorage(info: SystemInfo): DiagnosticResult[] {
    const results: DiagnosticResult[] = [];
    
    for (const storage of info.storage) {
      // Temperature check for NVMe
      if (storage.type === 'NVMe' && storage.temperature > 70) {
        results.push({
          timestamp: new Date(),
          category: 'thermal',
          severity: 'warning',
          component: 'Storage',
          message: `NVMe drive ${storage.device} temperature is high`,
          details: {
            device: storage.device,
            temperature: storage.temperature,
            threshold: 70
          },
          recommendation: 'Ensure adequate airflow over M.2 slots. Consider adding heatsinks if not present.'
        });
      }
      
      // Health check
      if (storage.health < 80) {
        results.push({
          timestamp: new Date(),
          category: 'hardware',
          severity: storage.health < 50 ? 'critical' : 'warning',
          component: 'Storage',
          message: `Drive ${storage.device} health is degraded`,
          details: {
            device: storage.device,
            health: storage.health,
            smart: storage.smart
          },
          recommendation: storage.health < 50 
            ? 'Back up data immediately and replace drive soon.'
            : 'Monitor drive health closely. Plan for replacement.'
        });
      }
      
      // Free space check
      const usedPercent = (storage.used / storage.size) * 100;
      if (usedPercent > 95) {
        results.push({
          timestamp: new Date(),
          category: 'performance',
          severity: 'critical',
          component: 'Storage',
          message: `Drive ${storage.device} is nearly full`,
          details: {
            device: storage.device,
            used: storage.used,
            size: storage.size,
            usedPercent
          },
          recommendation: 'Free up space immediately. System performance may be severely impacted.'
        });
      } else if (usedPercent > 85) {
        results.push({
          timestamp: new Date(),
          category: 'performance',
          severity: 'warning',
          component: 'Storage',
          message: `Drive ${storage.device} space is low`,
          details: {
            device: storage.device,
            used: storage.used,
            size: storage.size,
            usedPercent
          },
          recommendation: 'Consider cleaning up unnecessary files. Keep 15-20% free for optimal performance.'
        });
      }
    }
    
    return results;
  }

  private diagnoseThermal(info: SystemInfo): DiagnosticResult[] {
    const results: DiagnosticResult[] = [];
    const thermal = info.thermal;
    
    // Check fan speeds
    for (const fan of thermal.fans) {
      if (fan.speed > fan.maxSpeed * 0.9) {
        results.push({
          timestamp: new Date(),
          category: 'thermal',
          severity: 'warning',
          component: 'Cooling',
          message: `${fan.name} is running at high speed`,
          details: {
            fanName: fan.name,
            speed: fan.speed,
            maxSpeed: fan.maxSpeed,
            mode: fan.mode
          },
          recommendation: 'Check for dust buildup. Clean laptop vents and fans if necessary.'
        });
      }
    }
    
    // Check for thermal throttling conditions
    const highTempComponents = [];
    
    for (const cpuZone of thermal.cpu) {
      if (cpuZone.temperature > cpuZone.max * 0.9) {
        highTempComponents.push(`CPU ${cpuZone.name}`);
      }
    }
    
    for (const gpuZone of thermal.gpu) {
      if (gpuZone.temperature > gpuZone.max * 0.9) {
        highTempComponents.push(`GPU ${gpuZone.name}`);
      }
    }
    
    if (highTempComponents.length > 0) {
      results.push({
        timestamp: new Date(),
        category: 'thermal',
        severity: 'warning',
        component: 'System',
        message: 'Multiple components running hot',
        details: {
          components: highTempComponents,
          cpuTemps: thermal.cpu,
          gpuTemps: thermal.gpu
        },
        recommendation: 'Consider using a cooling pad, reducing ambient temperature, or lowering performance settings.'
      });
    }
    
    return results;
  }

  private diagnoseBattery(info: SystemInfo): DiagnosticResult[] {
    const results: DiagnosticResult[] = [];
    const battery = info.battery;
    
    if (!battery.present) {
      return results;
    }
    
    // Battery health check
    if (battery.health < 80) {
      results.push({
        timestamp: new Date(),
        category: 'hardware',
        severity: battery.health < 60 ? 'critical' : 'warning',
        component: 'Battery',
        message: 'Battery health is degraded',
        details: {
          health: battery.health,
          capacity: battery.capacity,
          designCapacity: battery.designCapacity,
          cycleCount: battery.cycleCount
        },
        recommendation: battery.health < 60
          ? 'Battery replacement recommended for optimal mobile usage.'
          : 'Monitor battery health. Consider replacement if runtime becomes insufficient.'
      });
    }
    
    // Charging behavior check
    if (battery.charging && battery.percent > 95) {
      results.push({
        timestamp: new Date(),
        category: 'hardware',
        severity: 'info',
        component: 'Battery',
        message: 'Battery is fully charged while plugged in',
        details: {
          percent: battery.percent,
          charging: battery.charging
        },
        recommendation: 'Consider enabling battery conservation mode (60-80% charge limit) to extend battery lifespan.'
      });
    }
    
    // Power mode check
    if (battery.powerMode === 'battery' && battery.profile === 'performance') {
      results.push({
        timestamp: new Date(),
        category: 'power',
        severity: 'warning',
        component: 'Battery',
        message: 'Performance mode active on battery power',
        details: {
          powerMode: battery.powerMode,
          profile: battery.profile,
          timeRemaining: battery.timeRemaining
        },
        recommendation: 'Switch to Balanced or Battery Saver mode to extend battery life.'
      });
    }
    
    return results;
  }
}