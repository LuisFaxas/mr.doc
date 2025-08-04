// Core type definitions for Mr.Doc

export interface SystemInfo {
  cpu: CPUInfo;
  gpu: GPUInfo;
  memory: MemoryInfo;
  storage: StorageInfo[];
  thermal: ThermalInfo;
  battery: BatteryInfo;
  network: NetworkInfo;
  os: OSInfo;
}

export interface CPUInfo {
  manufacturer: string;
  brand: string;
  model: string;
  cores: number;
  physicalCores: number;
  performanceCores?: number;
  efficiencyCores?: number;
  threads: number;
  speed: number;
  minSpeed: number;
  maxSpeed: number;
  temperature: number;
  load: number;
  powerLimit: {
    pl1: number;
    pl2: number;
  };
  coreLoads: number[];
  cache: {
    l1: number;
    l2: number;
    l3: number;
  };
}

export interface GPUInfo {
  vendor: string;
  model: string;
  vram: number;
  vramUsed: number;
  temperature: number;
  load: number;
  clockSpeed: number;
  memoryClockSpeed: number;
  powerDraw: number;
  powerLimit: number;
  fanSpeed: number;
  displays: DisplayInfo[];
  features: {
    rayTracing: boolean;
    dlss: boolean;
    dlss3: boolean;
    frameGeneration: boolean;
    reflex: boolean;
  };
}

export interface DisplayInfo {
  id: string;
  name: string;
  resolution: {
    width: number;
    height: number;
  };
  refreshRate: number;
  hdr: boolean;
  gsync: boolean;
  primary: boolean;
}

export interface MemoryInfo {
  total: number;
  used: number;
  free: number;
  available: number;
  speed: number;
  type: string; // DDR4, DDR5
  formFactor: string;
  channels: number;
  modules: MemoryModule[];
}

export interface MemoryModule {
  bank: string;
  size: number;
  speed: number;
  manufacturer: string;
  partNumber: string;
  voltage: number;
}

export interface StorageInfo {
  device: string;
  type: 'SSD' | 'HDD' | 'NVMe';
  size: number;
  used: number;
  temperature: number;
  health: number;
  interface: string; // SATA, PCIe 3.0, PCIe 4.0
  smart: SMARTData;
}

export interface SMARTData {
  powerOnHours: number;
  powerCycles: number;
  temperature: number;
  reallocatedSectors: number;
  pendingSectors: number;
  uncorrectableSectors: number;
  totalBytesWritten: number;
  totalBytesRead: number;
  wearLevel: number;
}

export interface ThermalInfo {
  cpu: ThermalZone[];
  gpu: ThermalZone[];
  system: ThermalZone[];
  fans: FanInfo[];
}

export interface ThermalZone {
  name: string;
  temperature: number;
  max: number;
  critical: number;
  sensor: string;
}

export interface FanInfo {
  name: string;
  speed: number;
  maxSpeed: number;
  mode: 'auto' | 'manual' | 'quiet' | 'balanced' | 'performance';
}

export interface BatteryInfo {
  present: boolean;
  charging: boolean;
  percent: number;
  voltage: number;
  capacity: number;
  designCapacity: number;
  health: number;
  cycleCount: number;
  timeRemaining: number;
  powerMode: 'battery' | 'ac';
  profile: 'balanced' | 'performance' | 'battery_saver';
}

export interface NetworkInfo {
  interfaces: NetworkInterface[];
  activeConnections: number;
  bandwidth: {
    download: number;
    upload: number;
  };
}

export interface NetworkInterface {
  name: string;
  type: 'ethernet' | 'wifi' | 'bluetooth';
  speed: number;
  ip4: string;
  ip6: string;
  mac: string;
  active: boolean;
}

export interface OSInfo {
  platform: 'win32';
  version: string;
  build: number;
  architecture: 'x64';
  hostname: string;
  uptime: number;
  user: string;
}

export interface PerformanceProfile {
  id: string;
  name: string;
  description: string;
  type: 'gaming' | 'productivity' | 'creative' | 'ai' | 'custom';
  settings: ProfileSettings;
  hardware: HardwareSettings;
}

export interface ProfileSettings {
  powerMode: 'balanced' | 'performance' | 'battery_saver';
  cpuBoost: boolean;
  gpuMode: 'integrated' | 'discrete' | 'hybrid';
  fanMode: 'auto' | 'quiet' | 'balanced' | 'performance' | 'custom';
  displayRefreshRate: number;
  networkOptimization: boolean;
  backgroundApps: 'normal' | 'restricted' | 'disabled';
}

export interface HardwareSettings {
  cpu: {
    pl1Limit: number;
    pl2Limit: number;
    undervolt: number;
    maxFrequency: number;
  };
  gpu: {
    powerLimit: number;
    tempLimit: number;
    memoryOffset: number;
    coreOffset: number;
  };
  ram: {
    xmpEnabled: boolean;
    frequency: number;
  };
}

export interface DiagnosticResult {
  timestamp: Date;
  category: 'hardware' | 'software' | 'performance' | 'thermal' | 'power';
  severity: 'info' | 'warning' | 'error' | 'critical';
  component: string;
  message: string;
  details: any;
  recommendation?: string;
}

export interface GameProfile {
  id: string;
  name: string;
  executable: string;
  settings: GameSettings;
  performance: GamePerformanceStats;
}

export interface GameSettings {
  dlss: 'off' | 'quality' | 'balanced' | 'performance' | 'ultra_performance';
  frameGeneration: boolean;
  reflex: boolean;
  rayTracing: boolean;
  vsync: boolean;
  targetFps: number;
  resolution: {
    width: number;
    height: number;
  };
}

export interface GamePerformanceStats {
  avgFps: number;
  minFps: number;
  maxFps: number;
  frameTime: number;
  gpuUsage: number;
  cpuUsage: number;
  vramUsage: number;
  temperature: {
    cpu: number;
    gpu: number;
  };
}