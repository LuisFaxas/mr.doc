import { EventEmitter } from 'events';
import * as si from 'systeminformation';
import { 
  SystemInfo, 
  CPUInfo, 
  GPUInfo, 
  MemoryInfo, 
  StorageInfo, 
  ThermalInfo, 
  BatteryInfo,
  NetworkInfo,
  OSInfo,
  HardwareSettings
} from '../../types';
import { Logger } from '../utils/Logger';
import { WMICollector } from '../../collectors/windows/wmi/WMICollector';
import { NVIDIACollector } from '../../collectors/nvidia/NVIDIACollector';

export class DataCollector extends EventEmitter {
  private logger: Logger;
  private wmiCollector: WMICollector;
  private nvidiaCollector: NVIDIACollector;
  private collectionInterval: number = 1000; // 1 second
  private isCollecting: boolean = false;
  
  // Add counters and caches for optimization
  private gpuUpdateCounter: number = 0;
  private tempUpdateCounter: number = 0;
  private lastGpuData: any = null;
  private lastTemps: any = null;

  constructor() {
    super();
    this.logger = new Logger('DataCollector');
    this.wmiCollector = new WMICollector();
    this.nvidiaCollector = new NVIDIACollector();
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Data Collector...');
    
    try {
      await this.wmiCollector.initialize();
      await this.nvidiaCollector.initialize();
      
      this.logger.info('Data Collector initialized');
    } catch (error) {
      this.logger.error('Failed to initialize Data Collector', error);
      throw error;
    }
  }

  public async collectSystemInfo(): Promise<SystemInfo> {
    try {
      const [cpu, gpu, memory, storage, thermal, battery, network, os] = await Promise.all([
        this.collectCPUInfo(),
        this.collectGPUInfo(),
        this.collectMemoryInfo(),
        this.collectStorageInfo(),
        this.collectThermalInfo(),
        this.collectBatteryInfo(),
        this.collectNetworkInfo(),
        this.collectOSInfo()
      ]);

      return {
        cpu,
        gpu,
        memory,
        storage,
        thermal,
        battery,
        network,
        os
      };
    } catch (error) {
      this.logger.error('Failed to collect system info', error);
      this.emit('collection-error', error);
      throw error;
    }
  }

  public async collectRealtimeData(): Promise<any> {
    try {
      // Optimize by only collecting essential real-time data
      const [cpuLoad, memoryUsage] = await Promise.all([
        si.currentLoad(),
        si.mem()
      ]);

      // GPU data is expensive, only collect every 3rd call
      let gpuData = this.lastGpuData || { load: 0, memoryUsed: 0, temperature: 0 };
      if (this.gpuUpdateCounter++ % 3 === 0) {
        gpuData = await this.nvidiaCollector.getGPUUsage();
        this.lastGpuData = gpuData; // Cache the result
      }

      // Temperature is also expensive, collect less frequently
      let temps = this.lastTemps || { main: 0 };
      if (this.tempUpdateCounter++ % 2 === 0) {
        temps = await si.cpuTemperature();
        this.lastTemps = temps; // Cache the result
      }

      return {
        cpu: {
          load: cpuLoad.currentLoad,
          coreLoads: cpuLoad.cpus.map(cpu => cpu.load),
          temperature: temps.main || 0
        },
        gpu: {
          load: gpuData.load || 0,
          memoryUsed: gpuData.memoryUsed || 0,
          temperature: gpuData.temperature || 0
        },
        memory: {
          used: memoryUsage.used,
          available: memoryUsage.available,
          percent: (memoryUsage.used / memoryUsage.total) * 100
        },
        timestamp: new Date()
      };
    } catch (error) {
      this.logger.error('Failed to collect realtime data', error);
      throw error;
    }
  }

  private async collectCPUInfo(): Promise<CPUInfo> {
    const [cpu, cpuTemp, cpuLoad] = await Promise.all([
      si.cpu(),
      si.cpuTemperature(),
      si.currentLoad()
    ]);

    // Get Intel-specific information
    const intelInfo = await this.wmiCollector.getIntelCPUInfo();

    return {
      manufacturer: cpu.manufacturer,
      brand: cpu.brand,
      model: cpu.model,
      cores: cpu.cores,
      physicalCores: cpu.physicalCores,
      performanceCores: intelInfo?.performanceCores,
      efficiencyCores: intelInfo?.efficiencyCores,
      threads: cpu.cores, // Assuming SMT is enabled
      speed: cpu.speed,
      minSpeed: cpu.speedMin,
      maxSpeed: cpu.speedMax,
      temperature: cpuTemp.main || 0,
      load: cpuLoad.currentLoad,
      powerLimit: {
        pl1: intelInfo?.pl1 || 125,
        pl2: intelInfo?.pl2 || 150
      },
      coreLoads: cpuLoad.cpus.map(cpu => cpu.load),
      cache: {
        l1: cpu.cache.l1d + cpu.cache.l1i,
        l2: cpu.cache.l2,
        l3: cpu.cache.l3
      }
    };
  }

  private async collectGPUInfo(): Promise<GPUInfo> {
    const graphics = await si.graphics();
    const nvidiaInfo = await this.nvidiaCollector.getGPUInfo();
    
    const primaryGPU = graphics.controllers.find(gpu => gpu.vendor.includes('NVIDIA')) || graphics.controllers[0];
    
    return {
      vendor: primaryGPU.vendor,
      model: primaryGPU.model,
      vram: (primaryGPU.vram || 0) * 1024 * 1024, // Convert to bytes
      vramUsed: nvidiaInfo?.memoryUsed || 0,
      temperature: nvidiaInfo?.temperature || 0,
      load: nvidiaInfo?.load || 0,
      clockSpeed: nvidiaInfo?.clockSpeed || primaryGPU.clockCore || 0,
      memoryClockSpeed: nvidiaInfo?.memoryClockSpeed || primaryGPU.clockMemory || 0,
      powerDraw: nvidiaInfo?.powerDraw || 0,
      powerLimit: nvidiaInfo?.powerLimit || 175,
      fanSpeed: nvidiaInfo?.fanSpeed || 0,
      displays: graphics.displays.map(display => ({
        id: display.deviceName || '',
        name: display.model,
        resolution: {
          width: display.currentResX || 1920,
          height: display.currentResY || 1080
        },
        refreshRate: display.currentRefreshRate || 60,
        hdr: false, // Will be determined by Windows API
        gsync: true, // Legion Pro 7i has G-Sync
        primary: display.main
      })),
      features: {
        rayTracing: true,
        dlss: true,
        dlss3: true,
        frameGeneration: true,
        reflex: true
      }
    };
  }

  private async collectMemoryInfo(): Promise<MemoryInfo> {
    const [mem, memLayout] = await Promise.all([
      si.mem(),
      si.memLayout()
    ]);

    return {
      total: mem.total,
      used: mem.used,
      free: mem.free,
      available: mem.available,
      speed: memLayout[0]?.clockSpeed || 5600,
      type: 'DDR5',
      formFactor: memLayout[0]?.formFactor || 'SODIMM',
      channels: memLayout.length,
      modules: memLayout.map(module => ({
        bank: module.bank,
        size: module.size,
        speed: module.clockSpeed || 5600,
        manufacturer: module.manufacturer || 'Unknown',
        partNumber: module.partNum || '',
        voltage: module.voltageConfigured || 1.1
      }))
    };
  }

  private async collectStorageInfo(): Promise<StorageInfo[]> {
    const [disks, fsSize] = await Promise.all([
      si.diskLayout(),
      si.fsSize()
    ]);

    return disks.map(disk => {
      const fs = fsSize.find(f => f.mount === 'C:' || f.mount === '/');
      const smartData = disk.smartData as any;
      
      return {
        device: disk.device,
        type: disk.type === 'SSD' ? 'NVMe' : disk.type as 'SSD' | 'HDD',
        size: disk.size,
        used: fs?.used || 0,
        temperature: smartData?.temperature || 0,
        health: 100 - (smartData?.reallocated_sector_ct || 0),
        interface: disk.interfaceType,
        smart: {
          powerOnHours: smartData?.power_on_hours || 0,
          powerCycles: smartData?.power_cycle_count || 0,
          temperature: smartData?.temperature || 0,
          reallocatedSectors: smartData?.reallocated_sector_ct || 0,
          pendingSectors: smartData?.current_pending_sector || 0,
          uncorrectableSectors: smartData?.offline_uncorrectable || 0,
          totalBytesWritten: smartData?.total_lbas_written || 0,
          totalBytesRead: smartData?.total_lbas_read || 0,
          wearLevel: smartData?.wear_leveling_count || 0
        }
      };
    });
  }

  private async collectThermalInfo(): Promise<ThermalInfo> {
    const temps = await si.cpuTemperature();
    const gpuTemp = await this.nvidiaCollector.getGPUTemperature();
    
    // Get fan information from WMI
    const fans = await this.wmiCollector.getFanInfo();

    return {
      cpu: temps.cores.map((temp, index) => ({
        name: `Core ${index}`,
        temperature: temp,
        max: temps.max,
        critical: 100,
        sensor: 'CPU Package'
      })),
      gpu: [{
        name: 'GPU Core',
        temperature: gpuTemp || 0,
        max: 87,
        critical: 93,
        sensor: 'GPU'
      }],
      system: [{
        name: 'System',
        temperature: temps.main,
        max: 85,
        critical: 95,
        sensor: 'Motherboard'
      }],
      fans: fans || []
    };
  }

  private async collectBatteryInfo(): Promise<BatteryInfo> {
    const battery = await si.battery();
    
    return {
      present: battery.hasBattery,
      charging: battery.isCharging,
      percent: battery.percent,
      voltage: battery.voltage,
      capacity: battery.currentCapacity,
      designCapacity: battery.designedCapacity,
      health: (battery.currentCapacity / battery.designedCapacity) * 100,
      cycleCount: battery.cycleCount,
      timeRemaining: battery.timeRemaining,
      powerMode: battery.acConnected ? 'ac' : 'battery',
      profile: 'balanced' // This would be determined by Windows power plan
    };
  }

  private async collectNetworkInfo(): Promise<NetworkInfo> {
    const [networkInterfaces, networkStats] = await Promise.all([
      si.networkInterfaces(),
      si.networkStats()
    ]);

    return {
      interfaces: networkInterfaces.map(iface => ({
        name: iface.iface,
        type: iface.type as 'ethernet' | 'wifi' | 'bluetooth',
        speed: iface.speed || 0,
        ip4: iface.ip4,
        ip6: iface.ip6,
        mac: iface.mac,
        active: iface.operstate === 'up'
      })),
      activeConnections: networkStats.length,
      bandwidth: {
        download: networkStats[0]?.rx_sec || 0,
        upload: networkStats[0]?.tx_sec || 0
      }
    };
  }

  private async collectOSInfo(): Promise<OSInfo> {
    const os = await si.osInfo();
    const time = await si.time();
    const users = await si.users();
    
    return {
      platform: 'win32',
      version: os.release,
      build: parseInt(os.build),
      architecture: os.arch as 'x64',
      hostname: os.hostname,
      uptime: time.uptime,
      user: users[0]?.user || ''
    };
  }

  public async applyHardwareSettings(settings: HardwareSettings): Promise<void> {
    this.logger.info('Applying hardware settings...');
    
    try {
      // Apply CPU settings
      if (settings.cpu) {
        await this.wmiCollector.setCPUPowerLimits(settings.cpu.pl1Limit, settings.cpu.pl2Limit);
      }
      
      // Apply GPU settings
      if (settings.gpu) {
        await this.nvidiaCollector.setGPUPowerLimit(settings.gpu.powerLimit);
        await this.nvidiaCollector.setGPUTempLimit(settings.gpu.tempLimit);
      }
      
      this.logger.info('Hardware settings applied successfully');
    } catch (error) {
      this.logger.error('Failed to apply hardware settings', error);
      throw error;
    }
  }

  public async shutdown(): Promise<void> {
    this.isCollecting = false;
    await this.wmiCollector.shutdown();
    await this.nvidiaCollector.shutdown();
    this.removeAllListeners();
    this.logger.info('Data Collector shut down');
  }
}