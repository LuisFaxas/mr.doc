import { exec } from 'child_process';
import { promisify } from 'util';
import { Logger } from '../../../core/utils/Logger';
import { FanInfo } from '../../../types';

const execAsync = promisify(exec);

export interface IntelCPUInfo {
  performanceCores?: number;
  efficiencyCores?: number;
  pl1?: number;
  pl2?: number;
}

export interface SystemTemperatures {
  cpuTemp: number;
  gpuTemp: number;
  systemTemp: number;
}

export class WMICollector {
  private logger: Logger;
  private powershellPath: string = 'powershell.exe';

  constructor() {
    this.logger = new Logger('WMICollector');
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing WMI Collector...');
    
    // Test PowerShell availability
    try {
      const result = await this.executePowerShell('Write-Output "PowerShell Available"');
      if (result.includes('PowerShell Available')) {
        this.logger.info('PowerShell is available');
      } else {
        throw new Error('PowerShell test failed');
      }
    } catch (error) {
      this.logger.error('PowerShell is not available', error);
      // Try alternative PowerShell path
      try {
        this.powershellPath = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
        const result = await this.executePowerShell('Write-Output "PowerShell Available"');
        if (result.includes('PowerShell Available')) {
          this.logger.info('PowerShell found at alternative path');
        }
      } catch (altError) {
        this.logger.error('PowerShell not found at alternative path either');
        throw new Error('PowerShell is required for WMI collection');
      }
    }
  }

  public async getIntelCPUInfo(): Promise<IntelCPUInfo | null> {
    try {
      // Get CPU configuration from WMI
      const cpuQuery = `
        $cpu = Get-WmiObject -Class Win32_Processor | Select-Object -First 1
        if ($cpu) {
          @{
            Name = $cpu.Name
            NumberOfCores = $cpu.NumberOfCores
            NumberOfLogicalProcessors = $cpu.NumberOfLogicalProcessors
            CurrentClockSpeed = $cpu.CurrentClockSpeed
            MaxClockSpeed = $cpu.MaxClockSpeed
            Manufacturer = $cpu.Manufacturer
            Description = $cpu.Description
          } | ConvertTo-Json -Compress
        } else {
          "{}"
        }
      `;
      
      const result = await this.executePowerShell(cpuQuery);
      
      if (!result || result === '{}') {
        this.logger.warn('No CPU data found via WMI');
        return null;
      }
      
      let cpuData;
      try {
        cpuData = JSON.parse(result);
      } catch (parseError) {
        this.logger.error('Failed to parse CPU data:', result);
        return null;
      }
      
      // Check if this is an Intel CPU
      if (!cpuData.Manufacturer || !cpuData.Manufacturer.toLowerCase().includes('intel')) {
        this.logger.warn('Not an Intel CPU:', cpuData.Manufacturer);
        return null;
      }
      
      this.logger.info(`Detected Intel CPU: ${cpuData.Name}`);
      
      // For Intel 14th gen, we need to detect P-cores and E-cores
      // This is a simplified approach - in production, we'd use Intel's APIs
      const totalCores = cpuData.NumberOfCores || 0;
      const isHybrid = cpuData.Name && (cpuData.Name.includes('14900') || cpuData.Name.includes('13900'));
      
      let info: IntelCPUInfo = {};
      
      if (isHybrid) {
        // Intel Core i9-14900HX has 8 P-cores and 16 E-cores
        // Intel Core i9-13900HX has 8 P-cores and 16 E-cores
        info.performanceCores = 8;
        info.efficiencyCores = 16;
      } else {
        // For non-hybrid CPUs, all cores are performance cores
        info.performanceCores = totalCores;
        info.efficiencyCores = 0;
      }
      
      // Get power limits from MSR (requires admin privileges)
      try {
        const powerInfo = await this.getIntelPowerLimits();
        if (powerInfo) {
          info.pl1 = powerInfo.pl1;
          info.pl2 = powerInfo.pl2;
        }
      } catch (error) {
        this.logger.warn('Could not read Intel power limits', error);
      }
      
      return info;
    } catch (error) {
      this.logger.error('Failed to get Intel CPU info', error);
      return null;
    }
  }

  public async getFanInfo(): Promise<FanInfo[]> {
    try {
      // Query Lenovo-specific WMI classes for fan information
      const fanQuery = `
        $fans = @()
        try {
          $lenovoFans = Get-WmiObject -Namespace root\\WMI -Class LENOVO_FAN_TABLE_DATA -ErrorAction SilentlyContinue
          if ($lenovoFans) {
            foreach ($fan in $lenovoFans) {
              $fans += @{
                Name = "System Fan " + $fan.FanNumber
                Speed = $fan.CurrentSpeed
                MaxSpeed = $fan.MaxSpeed
                Mode = "auto"
              }
            }
          }
        } catch {}
        
        # Fallback to generic fan monitoring
        if ($fans.Count -eq 0) {
          $fanSpeeds = Get-WmiObject -Class Win32_Fan -ErrorAction SilentlyContinue
          foreach ($fan in $fanSpeeds) {
            $fans += @{
              Name = $fan.Name
              Speed = $fan.DesiredSpeed
              MaxSpeed = 5000
              Mode = "auto"
            }
          }
        }
        
        $fans | ConvertTo-Json
      `;
      
      const result = await this.executePowerShell(fanQuery);
      const fans = JSON.parse(result || '[]');
      
      return fans.map((fan: any) => ({
        name: fan.Name || 'Unknown Fan',
        speed: fan.Speed || 0,
        maxSpeed: fan.MaxSpeed || 5000,
        mode: fan.Mode || 'auto'
      }));
    } catch (error) {
      this.logger.error('Failed to get fan info', error);
      return [];
    }
  }

  public async getSystemTemperatures(): Promise<SystemTemperatures> {
    try {
      const tempQuery = `
        $temps = @{
          cpuTemp = 0
          gpuTemp = 0
          systemTemp = 0
        }
        
        # Try MSAcpi_ThermalZoneTemperature for temperature data
        try {
          $thermalZones = Get-WmiObject -Namespace root\\WMI -Class MSAcpi_ThermalZoneTemperature -ErrorAction Stop
          foreach ($zone in $thermalZones) {
            $tempKelvin = $zone.CurrentTemperature / 10
            $tempCelsius = $tempKelvin - 273.15
            
            if ($zone.InstanceName -like "*CPU*") {
              $temps.cpuTemp = [math]::Round($tempCelsius, 1)
            } elseif ($zone.InstanceName -like "*GPU*") {
              $temps.gpuTemp = [math]::Round($tempCelsius, 1)
            } else {
              $temps.systemTemp = [math]::Max($temps.systemTemp, [math]::Round($tempCelsius, 1))
            }
          }
        } catch {}
        
        # Try Open Hardware Monitor if available
        try {
          $hardware = Get-WmiObject -Namespace root\\OpenHardwareMonitor -Class Hardware -ErrorAction Stop
          foreach ($hw in $hardware) {
            $sensors = Get-WmiObject -Namespace root\\OpenHardwareMonitor -Class Sensor | Where-Object { $_.Parent -eq $hw.Identifier }
            foreach ($sensor in $sensors) {
              if ($sensor.SensorType -eq "Temperature") {
                if ($hw.HardwareType -eq "CPU") {
                  $temps.cpuTemp = [math]::Max($temps.cpuTemp, $sensor.Value)
                } elseif ($hw.HardwareType -eq "GpuNvidia" -or $hw.HardwareType -eq "GpuAmd") {
                  $temps.gpuTemp = [math]::Max($temps.gpuTemp, $sensor.Value)
                }
              }
            }
          }
        } catch {}
        
        $temps | ConvertTo-Json
      `;
      
      const result = await this.executePowerShell(tempQuery);
      return JSON.parse(result);
    } catch (error) {
      this.logger.error('Failed to get system temperatures', error);
      return { cpuTemp: 0, gpuTemp: 0, systemTemp: 0 };
    }
  }

  public async setCPUPowerLimits(pl1: number, pl2: number): Promise<void> {
    try {
      // This would require ThrottleStop or Intel XTU integration
      // For now, we'll log the attempt
      this.logger.info(`Attempting to set CPU power limits: PL1=${pl1}W, PL2=${pl2}W`);
      
      // In a real implementation, we would:
      // 1. Use Intel's APIs or tools
      // 2. Modify MSR registers (requires driver)
      // 3. Use ThrottleStop's command line interface
      
      this.logger.warn('CPU power limit modification not yet implemented');
    } catch (error) {
      this.logger.error('Failed to set CPU power limits', error);
      throw error;
    }
  }

  public async getLenovoPerformanceMode(): Promise<string> {
    try {
      const query = `
        try {
          $mode = Get-WmiObject -Namespace root\\WMI -Class LENOVO_GAMEZONE_DATA -ErrorAction Stop
          $mode.ActiveThermalMode
        } catch {
          "unknown"
        }
      `;
      
      const result = await this.executePowerShell(query);
      const modeMap: { [key: string]: string } = {
        '1': 'quiet',
        '2': 'balanced',
        '3': 'performance'
      };
      
      return modeMap[result.trim()] || 'balanced';
    } catch (error) {
      this.logger.error('Failed to get Lenovo performance mode', error);
      return 'balanced';
    }
  }

  public async setLenovoPerformanceMode(mode: 'quiet' | 'balanced' | 'performance'): Promise<void> {
    try {
      const modeMap = {
        'quiet': 1,
        'balanced': 2,
        'performance': 3
      };
      
      const query = `
        try {
          $mode = Get-WmiObject -Namespace root\\WMI -Class LENOVO_GAMEZONE_DATA
          $mode.ActiveThermalMode = ${modeMap[mode]}
          $mode.Put()
          "Success"
        } catch {
          throw $_
        }
      `;
      
      await this.executePowerShell(query);
      this.logger.info(`Set Lenovo performance mode to: ${mode}`);
    } catch (error) {
      this.logger.error('Failed to set Lenovo performance mode', error);
      throw error;
    }
  }

  private async getIntelPowerLimits(): Promise<{ pl1: number; pl2: number } | null> {
    try {
      // This is a placeholder - actual implementation would use:
      // 1. Intel Power Gadget API
      // 2. MSR register reading (requires driver)
      // 3. WMI classes if available
      
      return {
        pl1: 125, // Default for i9-14900HX
        pl2: 157  // Default for i9-14900HX
      };
    } catch (error) {
      return null;
    }
  }

  private async executePowerShell(command: string): Promise<string> {
    try {
      // Write command to a temporary file to avoid escaping issues
      const fs = require('fs');
      const path = require('path');
      const os = require('os');
      
      const tempFile = path.join(os.tmpdir(), `ps_${Date.now()}.ps1`);
      fs.writeFileSync(tempFile, command, 'utf8');
      
      const { stdout, stderr } = await execAsync(
        `powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "${tempFile}"`,
        {
          windowsHide: true,
          maxBuffer: 1024 * 1024 // 1MB buffer
        }
      );
      
      // Clean up temp file
      try {
        fs.unlinkSync(tempFile);
      } catch (e) {
        // Ignore cleanup errors
      }
      
      if (stderr && !stderr.includes('WARNING')) {
        this.logger.warn(`PowerShell stderr: ${stderr}`);
      }
      
      return stdout.trim();
    } catch (error: any) {
      this.logger.error('PowerShell execution failed:', error.message);
      if (error.stderr) {
        this.logger.error('PowerShell stderr:', error.stderr);
      }
      throw error;
    }
  }

  public async shutdown(): Promise<void> {
    this.logger.info('WMI Collector shut down');
  }
}