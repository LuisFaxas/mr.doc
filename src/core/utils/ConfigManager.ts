import * as fs from 'fs';
import * as path from 'path';
import { DiagnosticEngineConfig } from '../engine/DiagnosticEngine';

interface AppConfig {
  engine: DiagnosticEngineConfig & {
    performanceMode?: 'light' | 'normal' | 'performance';
  };
  ui: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    notifications: boolean;
    overlay: {
      enabled: boolean;
      position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
      opacity: number;
    };
  };
  performance: {
    profiles: {
      gaming: boolean;
      productivity: boolean;
      creative: boolean;
      ai: boolean;
    };
    autoSwitch: boolean;
    batteryOptimization: boolean;
  };
  legion: {
    fanControl: boolean;
    rgbSync: boolean;
    performanceMode: 'quiet' | 'balanced' | 'performance';
    hybridMode: 'off' | 'auto' | 'igpu-only';
  };
  monitoring: {
    cpu: boolean;
    gpu: boolean;
    memory: boolean;
    storage: boolean;
    network: boolean;
    battery: boolean;
  };
  advanced: {
    telemetry: boolean;
    errorReporting: boolean;
    beta: boolean;
    developerMode: boolean;
  };
}

export class ConfigManager {
  private static instance: ConfigManager;
  private configPath: string;
  private config: AppConfig;
  private defaultConfig: AppConfig = {
    engine: {
      updateInterval: 10000, // Default to 10s for normal mode
      enableRealtime: true,
      logLevel: 'info',
      performanceMode: 'normal', // Default to normal mode
      modules: [
        'hardware',
        'software',
        'performance',
        'security',
        'gaming',
        'development',
        'video',
        'ai'
      ]
    },
    ui: {
      theme: 'auto',
      language: 'en',
      notifications: true,
      overlay: {
        enabled: false,
        position: 'top-right',
        opacity: 0.8
      }
    },
    performance: {
      profiles: {
        gaming: true,
        productivity: true,
        creative: true,
        ai: true
      },
      autoSwitch: true,
      batteryOptimization: true
    },
    legion: {
      fanControl: true,
      rgbSync: true,
      performanceMode: 'balanced',
      hybridMode: 'auto'
    },
    monitoring: {
      cpu: true,
      gpu: true,
      memory: true,
      storage: true,
      network: true,
      battery: true
    },
    advanced: {
      telemetry: false,
      errorReporting: true,
      beta: false,
      developerMode: false
    }
  };

  private constructor() {
    this.configPath = path.join(process.cwd(), 'config', 'app.config.json');
    this.config = this.defaultConfig;
    this.loadConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): void {
    try {
      if (fs.existsSync(this.configPath)) {
        const data = fs.readFileSync(this.configPath, 'utf8');
        this.config = { ...this.defaultConfig, ...JSON.parse(data) };
      } else {
        this.config = this.defaultConfig;
        this.saveConfig();
      }
    } catch (error) {
      console.error('Failed to load config:', error);
      this.config = this.defaultConfig;
    }
  }

  private saveConfig(): void {
    try {
      const dir = path.dirname(this.configPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
    } catch (error) {
      console.error('Failed to save config:', error);
    }
  }

  public getConfig(): AppConfig {
    return { ...this.config };
  }

  public getEngineConfig(): DiagnosticEngineConfig {
    return { ...this.config.engine };
  }

  public updateConfig(updates: Partial<AppConfig>): void {
    this.config = { ...this.config, ...updates };
    this.saveConfig();
  }

  public updateEngineConfig(updates: Partial<DiagnosticEngineConfig>): void {
    this.config.engine = { ...this.config.engine, ...updates };
    this.saveConfig();
  }

  public resetToDefaults(): void {
    this.config = this.defaultConfig;
    this.saveConfig();
  }

  public get(path: string): any {
    const keys = path.split('.');
    let value: any = this.config;
    
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        return undefined;
      }
    }
    
    return value;
  }

  public setPerformanceMode(mode: 'light' | 'normal' | 'performance'): void {
    // Adjust update intervals based on performance mode
    const intervals = {
      light: 30000,    // 30 seconds - minimal CPU usage
      normal: 10000,   // 10 seconds - balanced
      performance: 5000 // 5 seconds - more responsive but higher CPU
    };
    
    this.config.engine.performanceMode = mode;
    this.config.engine.updateInterval = intervals[mode];
    this.saveConfig();
    
    console.log(`Performance mode set to: ${mode} (interval: ${intervals[mode]}ms)`);
  }

  public set(path: string, value: any): void {
    const keys = path.split('.');
    let current: any = this.config;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
    this.saveConfig();
  }
}