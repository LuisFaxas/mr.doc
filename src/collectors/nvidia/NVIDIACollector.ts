import { exec } from 'child_process';
import { promisify } from 'util';
import { Logger } from '../../core/utils/Logger';
import * as path from 'path';
import * as fs from 'fs';

const execAsync = promisify(exec);

export interface NVIDIAGPUInfo {
  name: string;
  temperature: number;
  load: number;
  memoryUsed: number;
  memoryTotal: number;
  clockSpeed: number;
  memoryClockSpeed: number;
  powerDraw: number;
  powerLimit: number;
  fanSpeed: number;
}

export class NVIDIACollector {
  private logger: Logger;
  private nvidiaSmiPath: string = '';
  private isAvailable: boolean = false;

  constructor() {
    this.logger = new Logger('NVIDIACollector');
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing NVIDIA Collector...');
    
    // Find nvidia-smi executable
    this.nvidiaSmiPath = await this.findNvidiaSmi();
    
    if (this.nvidiaSmiPath) {
      this.isAvailable = true;
      this.logger.info(`Found nvidia-smi at: ${this.nvidiaSmiPath}`);
      
      // Test nvidia-smi
      try {
        await this.executeNvidiaSmi('--query');
        this.logger.info('NVIDIA GPU detected and accessible');
      } catch (error) {
        this.logger.error('nvidia-smi test failed', error);
        this.isAvailable = false;
      }
    } else {
      this.logger.warn('nvidia-smi not found. NVIDIA GPU monitoring will be limited.');
    }
  }

  public async getGPUInfo(): Promise<NVIDIAGPUInfo | null> {
    if (!this.isAvailable) {
      return null;
    }

    try {
      const query = '--query-gpu=name,temperature.gpu,utilization.gpu,memory.used,memory.total,clocks.gr,clocks.mem,power.draw,power.limit,fan.speed';
      const format = '--format=csv,noheader,nounits';
      
      const result = await this.executeNvidiaSmi(`${query} ${format}`);
      const values = result.trim().split(', ');
      
      if (values.length < 10) {
        throw new Error('Unexpected nvidia-smi output format');
      }
      
      return {
        name: values[0],
        temperature: parseFloat(values[1]),
        load: parseFloat(values[2]),
        memoryUsed: parseFloat(values[3]) * 1024 * 1024, // Convert to bytes
        memoryTotal: parseFloat(values[4]) * 1024 * 1024, // Convert to bytes
        clockSpeed: parseFloat(values[5]),
        memoryClockSpeed: parseFloat(values[6]),
        powerDraw: parseFloat(values[7]),
        powerLimit: parseFloat(values[8]),
        fanSpeed: parseFloat(values[9]) || 0
      };
    } catch (error) {
      this.logger.error('Failed to get GPU info', error);
      return null;
    }
  }

  public async getGPUUsage(): Promise<{ load: number; memoryUsed: number; temperature: number }> {
    const info = await this.getGPUInfo();
    
    if (!info) {
      return { load: 0, memoryUsed: 0, temperature: 0 };
    }
    
    return {
      load: info.load,
      memoryUsed: info.memoryUsed,
      temperature: info.temperature
    };
  }

  public async getGPUTemperature(): Promise<number> {
    const info = await this.getGPUInfo();
    return info?.temperature || 0;
  }

  public async setGPUPowerLimit(powerLimit: number): Promise<void> {
    if (!this.isAvailable) {
      throw new Error('NVIDIA GPU not available');
    }

    try {
      // Power limit must be within valid range (typically 80-175W for RTX 4090 Mobile)
      const minPower = 80;
      const maxPower = 175;
      
      if (powerLimit < minPower || powerLimit > maxPower) {
        throw new Error(`Power limit must be between ${minPower}W and ${maxPower}W`);
      }
      
      await this.executeNvidiaSmi(`-pl ${powerLimit}`);
      this.logger.info(`Set GPU power limit to ${powerLimit}W`);
    } catch (error) {
      this.logger.error('Failed to set GPU power limit', error);
      throw error;
    }
  }

  public async setGPUTempLimit(tempLimit: number): Promise<void> {
    if (!this.isAvailable) {
      throw new Error('NVIDIA GPU not available');
    }

    try {
      // Temperature limit typically 83-93°C for mobile GPUs
      const minTemp = 70;
      const maxTemp = 93;
      
      if (tempLimit < minTemp || tempLimit > maxTemp) {
        throw new Error(`Temperature limit must be between ${minTemp}°C and ${maxTemp}°C`);
      }
      
      await this.executeNvidiaSmi(`-gtt ${tempLimit}`);
      this.logger.info(`Set GPU temperature limit to ${tempLimit}°C`);
    } catch (error) {
      this.logger.error('Failed to set GPU temperature limit', error);
      throw error;
    }
  }

  public async getDLSSSupport(): Promise<boolean> {
    // RTX 4090 Mobile supports DLSS 3
    const info = await this.getGPUInfo();
    if (info && info.name.includes('RTX 40')) {
      return true;
    }
    return false;
  }

  public async getFrameGenerationSupport(): Promise<boolean> {
    // RTX 4090 Mobile supports Frame Generation
    const info = await this.getGPUInfo();
    if (info && info.name.includes('RTX 40')) {
      return true;
    }
    return false;
  }

  private async findNvidiaSmi(): Promise<string> {
    const possiblePaths = [
      'C:\\Program Files\\NVIDIA Corporation\\NVSMI\\nvidia-smi.exe',
      'C:\\Windows\\System32\\nvidia-smi.exe',
      process.env.PROGRAMFILES + '\\NVIDIA Corporation\\NVSMI\\nvidia-smi.exe'
    ];
    
    // Check common locations
    for (const nvPath of possiblePaths) {
      if (nvPath && fs.existsSync(nvPath)) {
        return nvPath;
      }
    }
    
    // Try to find it in PATH
    try {
      const { stdout } = await execAsync('where nvidia-smi');
      const paths = stdout.trim().split('\n');
      if (paths[0]) {
        return paths[0];
      }
    } catch (error) {
      // nvidia-smi not in PATH
    }
    
    return '';
  }

  private async executeNvidiaSmi(args: string): Promise<string> {
    if (!this.nvidiaSmiPath) {
      throw new Error('nvidia-smi not available');
    }

    const { stdout, stderr } = await execAsync(`"${this.nvidiaSmiPath}" ${args}`);
    
    if (stderr && !stderr.includes('warning')) {
      throw new Error(`nvidia-smi error: ${stderr}`);
    }
    
    return stdout;
  }

  public async shutdown(): Promise<void> {
    this.logger.info('NVIDIA Collector shut down');
  }
}