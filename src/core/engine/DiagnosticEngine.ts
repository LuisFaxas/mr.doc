import { EventEmitter } from 'events';
import { SystemInfo, DiagnosticResult, PerformanceProfile } from '../../types';
import { Logger } from '../utils/Logger';
import { ConfigManager } from '../utils/ConfigManager';
import { ModuleManager } from './ModuleManager';
import { SchedulerService } from '../scheduler/SchedulerService';
import { DataCollector } from './DataCollector';

export interface DiagnosticEngineConfig {
  updateInterval: number;
  enableRealtime: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  modules: string[];
}

export class DiagnosticEngine extends EventEmitter {
  private static instance: DiagnosticEngine;
  private config: DiagnosticEngineConfig;
  private logger: Logger;
  private moduleManager: ModuleManager;
  private scheduler: SchedulerService;
  private dataCollector: DataCollector;
  private isRunning: boolean = false;
  private updateTimer: NodeJS.Timeout | null = null;
  private systemInfo: SystemInfo | null = null;
  private activeProfile: PerformanceProfile | null = null;

  private constructor() {
    super();
    this.logger = new Logger('DiagnosticEngine');
    this.config = ConfigManager.getInstance().getEngineConfig();
    this.moduleManager = new ModuleManager();
    this.scheduler = new SchedulerService();
    this.dataCollector = new DataCollector();
  }

  public static getInstance(): DiagnosticEngine {
    if (!DiagnosticEngine.instance) {
      DiagnosticEngine.instance = new DiagnosticEngine();
    }
    return DiagnosticEngine.instance;
  }

  public async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing Diagnostic Engine...');
      
      // Initialize components
      await this.moduleManager.initialize();
      await this.scheduler.initialize();
      await this.dataCollector.initialize();
      
      // Load modules
      for (const moduleName of this.config.modules) {
        await this.moduleManager.loadModule(moduleName);
      }
      
      // Set up event listeners
      this.setupEventListeners();
      
      // Perform initial system scan
      await this.performSystemScan();
      
      this.logger.info('Diagnostic Engine initialized successfully');
      this.emit('initialized');
    } catch (error) {
      this.logger.error('Failed to initialize Diagnostic Engine', error);
      throw error;
    }
  }

  public async start(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn('Diagnostic Engine is already running');
      return;
    }

    this.logger.info('Starting Diagnostic Engine...');
    this.isRunning = true;
    
    // Start real-time monitoring if enabled
    if (this.config.enableRealtime) {
      this.startRealtimeMonitoring();
    }
    
    // Start scheduled tasks
    await this.scheduler.start();
    
    // Start modules
    await this.moduleManager.startAll();
    
    this.emit('started');
    this.logger.info('Diagnostic Engine started');
  }

  public async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    this.logger.info('Stopping Diagnostic Engine...');
    this.isRunning = false;
    
    // Stop real-time monitoring
    this.stopRealtimeMonitoring();
    
    // Stop scheduled tasks
    await this.scheduler.stop();
    
    // Stop modules
    await this.moduleManager.stopAll();
    
    this.emit('stopped');
    this.logger.info('Diagnostic Engine stopped');
  }

  public async performSystemScan(): Promise<SystemInfo> {
    this.logger.info('Performing system scan...');
    
    try {
      const scanResults = await this.dataCollector.collectSystemInfo();
      this.systemInfo = scanResults;
      
      // Analyze results
      const diagnostics = await this.analyzeSystemInfo(scanResults);
      
      // Emit diagnostics
      for (const diagnostic of diagnostics) {
        this.emit('diagnostic', diagnostic);
      }
      
      this.emit('scan-complete', scanResults);
      return scanResults;
    } catch (error) {
      this.logger.error('System scan failed', error);
      throw error;
    }
  }

  public async applyProfile(profile: PerformanceProfile): Promise<void> {
    this.logger.info(`Applying performance profile: ${profile.name}`);
    
    try {
      // Stop current profile if active
      if (this.activeProfile) {
        await this.moduleManager.deactivateProfile(this.activeProfile);
      }
      
      // Apply new profile
      await this.moduleManager.activateProfile(profile);
      this.activeProfile = profile;
      
      // Update system settings
      await this.dataCollector.applyHardwareSettings(profile.hardware);
      
      this.emit('profile-applied', profile);
      this.logger.info(`Profile ${profile.name} applied successfully`);
    } catch (error) {
      this.logger.error(`Failed to apply profile ${profile.name}`, error);
      throw error;
    }
  }

  public getSystemInfo(): SystemInfo | null {
    return this.systemInfo;
  }

  public getActiveProfile(): PerformanceProfile | null {
    return this.activeProfile;
  }

  public async runDiagnostic(category: string): Promise<DiagnosticResult[]> {
    this.logger.info(`Running diagnostic for category: ${category}`);
    
    const module = this.moduleManager.getModule(category);
    if (!module) {
      throw new Error(`Diagnostic module ${category} not found`);
    }
    
    return await module.diagnose();
  }

  private startRealtimeMonitoring(): void {
    this.updateTimer = setInterval(async () => {
      try {
        const updates = await this.dataCollector.collectRealtimeData();
        this.emit('realtime-update', updates);
        
        // Check for anomalies
        const anomalies = await this.detectAnomalies(updates);
        for (const anomaly of anomalies) {
          this.emit('anomaly-detected', anomaly);
        }
      } catch (error) {
        this.logger.error('Real-time monitoring error', error);
      }
    }, this.config.updateInterval);
  }

  private stopRealtimeMonitoring(): void {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  }

  private setupEventListeners(): void {
    // Module events
    this.moduleManager.on('module-loaded', (moduleName: string) => {
      this.logger.info(`Module loaded: ${moduleName}`);
      this.emit('module-loaded', moduleName);
    });
    
    this.moduleManager.on('module-error', (error: any) => {
      this.logger.error('Module error', error);
      this.emit('module-error', error);
    });
    
    // Scheduler events
    this.scheduler.on('task-completed', (taskName: string) => {
      this.logger.debug(`Scheduled task completed: ${taskName}`);
    });
    
    // Data collector events
    this.dataCollector.on('collection-error', (error: any) => {
      this.logger.error('Data collection error', error);
    });
  }

  private async analyzeSystemInfo(info: SystemInfo): Promise<DiagnosticResult[]> {
    const results: DiagnosticResult[] = [];
    
    // CPU analysis
    if (info.cpu.temperature > 90) {
      results.push({
        timestamp: new Date(),
        category: 'thermal',
        severity: 'warning',
        component: 'CPU',
        message: 'CPU temperature is high',
        details: { temperature: info.cpu.temperature },
        recommendation: 'Check cooling system and consider undervolting'
      });
    }
    
    // GPU analysis
    if (info.gpu.vramUsed / info.gpu.vram > 0.9) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'warning',
        component: 'GPU',
        message: 'VRAM usage is high',
        details: { vramUsed: info.gpu.vramUsed, vramTotal: info.gpu.vram },
        recommendation: 'Lower texture quality or resolution'
      });
    }
    
    // Memory analysis
    if (info.memory.available < 2048) {
      results.push({
        timestamp: new Date(),
        category: 'performance',
        severity: 'warning',
        component: 'Memory',
        message: 'Low available memory',
        details: { available: info.memory.available },
        recommendation: 'Close unnecessary applications'
      });
    }
    
    // Battery analysis (for laptops)
    if (info.battery.present && info.battery.health < 80) {
      results.push({
        timestamp: new Date(),
        category: 'hardware',
        severity: 'warning',
        component: 'Battery',
        message: 'Battery health is degraded',
        details: { health: info.battery.health },
        recommendation: 'Consider battery replacement'
      });
    }
    
    return results;
  }

  private async detectAnomalies(data: any): Promise<DiagnosticResult[]> {
    // Implement anomaly detection logic
    // This would use ML models in a full implementation
    return [];
  }

  public async shutdown(): Promise<void> {
    await this.stop();
    await this.moduleManager.shutdown();
    await this.scheduler.shutdown();
    await this.dataCollector.shutdown();
    this.removeAllListeners();
    this.logger.info('Diagnostic Engine shut down');
  }
}