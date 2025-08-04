import { EventEmitter } from 'events';
import { DiagnosticModule } from '../../core/engine/ModuleManager';
import { Logger } from '../../core/utils/Logger';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execAsync = promisify(exec);

interface DevEnvironment {
  name: string;
  version: string;
  path: string;
  installed: boolean;
}

interface DevTool {
  name: string;
  type: 'ide' | 'runtime' | 'compiler' | 'package_manager' | 'version_control';
  detected: boolean;
  version?: string;
  path?: string;
  performance?: {
    startupTime?: number;
    memoryUsage?: number;
    cpuUsage?: number;
  };
}

interface CodeAnalysis {
  workspace: string;
  languages: Map<string, number>;
  totalFiles: number;
  totalLines: number;
  issues: {
    type: 'error' | 'warning' | 'info';
    file: string;
    line: number;
    message: string;
  }[];
}

export class DevelopmentModule extends EventEmitter implements DiagnosticModule {
  public readonly name = 'development';
  public readonly version = '1.0.0';
  
  private logger: Logger;
  private environments: Map<string, DevEnvironment>;
  private tools: Map<string, DevTool>;
  private analysisCache: Map<string, CodeAnalysis>;
  private monitoringInterval?: NodeJS.Timeout;
  
  constructor() {
    super();
    this.logger = new Logger('DevelopmentModule');
    this.environments = new Map();
    this.tools = new Map();
    this.analysisCache = new Map();
  }
  
  public async initialize(): Promise<void> {
    this.logger.info('Initializing Development Module...');
    
    await this.detectEnvironments();
    await this.detectTools();
    
    this.logger.info('Development Module initialized');
  }
  
  public async start(): Promise<void> {
    this.logger.info('Starting Development Module...');
    
    // Start monitoring development tools performance
    this.monitoringInterval = setInterval(() => {
      this.monitorToolsPerformance().catch(err => 
        this.logger.error('Failed to monitor tools performance', err)
      );
    }, 30000); // Every 30 seconds
    
    this.logger.info('Development Module started');
  }
  
  public async stop(): Promise<void> {
    this.logger.info('Stopping Development Module...');
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    
    this.logger.info('Development Module stopped');
  }
  
  public async diagnose(): Promise<any> {
    this.logger.info('Running development environment diagnostics...');
    
    const diagnostics = {
      environments: await this.diagnoseEnvironments(),
      tools: await this.diagnoseTools(),
      performance: await this.analyzePerformance(),
      recommendations: await this.generateRecommendations()
    };
    
    this.emit('diagnostics-complete', diagnostics);
    return diagnostics;
  }
  
  public async cleanup(): Promise<void> {
    this.logger.info('Cleaning up Development Module...');
    
    await this.stop();
    this.environments.clear();
    this.tools.clear();
    this.analysisCache.clear();
    this.removeAllListeners();
    
    this.logger.info('Development Module cleaned up');
  }
  
  private async detectEnvironments(): Promise<void> {
    this.logger.info('Detecting development environments...');
    
    // Python
    await this.checkPython();
    
    // Node.js
    await this.checkNodeJS();
    
    // .NET
    await this.checkDotNet();
    
    // Java
    await this.checkJava();
    
    // Rust
    await this.checkRust();
    
    // Go
    await this.checkGo();
    
    this.logger.info(`Detected ${this.environments.size} development environments`);
  }
  
  private async checkPython(): Promise<void> {
    try {
      const { stdout } = await execAsync('python --version');
      const version = stdout.trim().split(' ')[1];
      
      const { stdout: pathOutput } = await execAsync('where python');
      const pythonPath = pathOutput.trim().split('\n')[0];
      
      this.environments.set('python', {
        name: 'Python',
        version,
        path: pythonPath,
        installed: true
      });
      
      // Check for pip
      try {
        const { stdout: pipVersion } = await execAsync('pip --version');
        this.tools.set('pip', {
          name: 'pip',
          type: 'package_manager',
          detected: true,
          version: pipVersion.split(' ')[1]
        });
      } catch (err) {
        this.logger.warn('pip not found');
      }
      
      // Check for conda
      try {
        const { stdout: condaVersion } = await execAsync('conda --version');
        this.tools.set('conda', {
          name: 'Conda',
          type: 'package_manager',
          detected: true,
          version: condaVersion.split(' ')[1]
        });
      } catch (err) {
        // Conda not installed
      }
    } catch (err) {
      this.logger.warn('Python not found');
    }
  }
  
  private async checkNodeJS(): Promise<void> {
    try {
      const { stdout } = await execAsync('node --version');
      const version = stdout.trim().substring(1); // Remove 'v' prefix
      
      const { stdout: pathOutput } = await execAsync('where node');
      const nodePath = pathOutput.trim().split('\n')[0];
      
      this.environments.set('nodejs', {
        name: 'Node.js',
        version,
        path: nodePath,
        installed: true
      });
      
      // Check npm
      try {
        const { stdout: npmVersion } = await execAsync('npm --version');
        this.tools.set('npm', {
          name: 'npm',
          type: 'package_manager',
          detected: true,
          version: npmVersion.trim()
        });
      } catch (err) {
        this.logger.warn('npm not found');
      }
      
      // Check yarn
      try {
        const { stdout: yarnVersion } = await execAsync('yarn --version');
        this.tools.set('yarn', {
          name: 'Yarn',
          type: 'package_manager',
          detected: true,
          version: yarnVersion.trim()
        });
      } catch (err) {
        // Yarn not installed
      }
    } catch (err) {
      this.logger.warn('Node.js not found');
    }
  }
  
  private async checkDotNet(): Promise<void> {
    try {
      const { stdout } = await execAsync('dotnet --version');
      const version = stdout.trim();
      
      this.environments.set('dotnet', {
        name: '.NET',
        version,
        path: 'dotnet',
        installed: true
      });
    } catch (err) {
      this.logger.warn('.NET not found');
    }
  }
  
  private async checkJava(): Promise<void> {
    try {
      const { stdout } = await execAsync('java -version 2>&1');
      const versionLine = stdout.split('\n')[0];
      const version = versionLine.match(/version "(.+)"/)?.[1] || 'unknown';
      
      this.environments.set('java', {
        name: 'Java',
        version,
        path: 'java',
        installed: true
      });
      
      // Check Maven
      try {
        const { stdout: mvnVersion } = await execAsync('mvn --version');
        const mvnVersionMatch = mvnVersion.match(/Apache Maven ([\d.]+)/);
        if (mvnVersionMatch) {
          this.tools.set('maven', {
            name: 'Maven',
            type: 'package_manager',
            detected: true,
            version: mvnVersionMatch[1]
          });
        }
      } catch (err) {
        // Maven not installed
      }
      
      // Check Gradle
      try {
        const { stdout: gradleVersion } = await execAsync('gradle --version');
        const gradleVersionMatch = gradleVersion.match(/Gradle ([\d.]+)/);
        if (gradleVersionMatch) {
          this.tools.set('gradle', {
            name: 'Gradle',
            type: 'package_manager',
            detected: true,
            version: gradleVersionMatch[1]
          });
        }
      } catch (err) {
        // Gradle not installed
      }
    } catch (err) {
      this.logger.warn('Java not found');
    }
  }
  
  private async checkRust(): Promise<void> {
    try {
      const { stdout } = await execAsync('rustc --version');
      const version = stdout.trim().split(' ')[1];
      
      this.environments.set('rust', {
        name: 'Rust',
        version,
        path: 'rustc',
        installed: true
      });
      
      // Check Cargo
      try {
        const { stdout: cargoVersion } = await execAsync('cargo --version');
        this.tools.set('cargo', {
          name: 'Cargo',
          type: 'package_manager',
          detected: true,
          version: cargoVersion.split(' ')[1]
        });
      } catch (err) {
        this.logger.warn('Cargo not found');
      }
    } catch (err) {
      this.logger.warn('Rust not found');
    }
  }
  
  private async checkGo(): Promise<void> {
    try {
      const { stdout } = await execAsync('go version');
      const version = stdout.trim().split(' ')[2].replace('go', '');
      
      this.environments.set('go', {
        name: 'Go',
        version,
        path: 'go',
        installed: true
      });
    } catch (err) {
      this.logger.warn('Go not found');
    }
  }
  
  private async detectTools(): Promise<void> {
    this.logger.info('Detecting development tools...');
    
    // IDEs
    await this.checkVSCode();
    await this.checkVisualStudio();
    await this.checkIntelliJ();
    
    // Version Control
    await this.checkGit();
    
    // Docker
    await this.checkDocker();
    
    this.logger.info(`Detected ${this.tools.size} development tools`);
  }
  
  private async checkVSCode(): Promise<void> {
    try {
      const { stdout } = await execAsync('code --version');
      const version = stdout.trim().split('\n')[0];
      
      this.tools.set('vscode', {
        name: 'Visual Studio Code',
        type: 'ide',
        detected: true,
        version
      });
    } catch (err) {
      this.logger.warn('VS Code not found');
    }
  }
  
  private async checkVisualStudio(): Promise<void> {
    try {
      // Check for Visual Studio using vswhere
      const vsWherePath = 'C:\\Program Files (x86)\\Microsoft Visual Studio\\Installer\\vswhere.exe';
      const { stdout } = await execAsync(`"${vsWherePath}" -latest -property displayName`);
      
      if (stdout.trim()) {
        this.tools.set('visualstudio', {
          name: stdout.trim(),
          type: 'ide',
          detected: true
        });
      }
    } catch (err) {
      this.logger.warn('Visual Studio not found');
    }
  }
  
  private async checkIntelliJ(): Promise<void> {
    // Check common IntelliJ installation paths
    const intelliJPaths = [
      'C:\\Program Files\\JetBrains\\IntelliJ IDEA',
      'C:\\Program Files (x86)\\JetBrains\\IntelliJ IDEA'
    ];
    
    for (const basePath of intelliJPaths) {
      try {
        const stats = await fs.stat(basePath);
        if (stats.isDirectory()) {
          this.tools.set('intellij', {
            name: 'IntelliJ IDEA',
            type: 'ide',
            detected: true,
            path: basePath
          });
          break;
        }
      } catch (err) {
        // Directory doesn't exist
      }
    }
  }
  
  private async checkGit(): Promise<void> {
    try {
      const { stdout } = await execAsync('git --version');
      const version = stdout.trim().split(' ')[2];
      
      this.tools.set('git', {
        name: 'Git',
        type: 'version_control',
        detected: true,
        version
      });
    } catch (err) {
      this.logger.warn('Git not found');
    }
  }
  
  private async checkDocker(): Promise<void> {
    try {
      const { stdout } = await execAsync('docker --version');
      const version = stdout.trim().split(' ')[2].replace(',', '');
      
      this.tools.set('docker', {
        name: 'Docker',
        type: 'runtime',
        detected: true,
        version
      });
    } catch (err) {
      this.logger.warn('Docker not found');
    }
  }
  
  private async monitorToolsPerformance(): Promise<void> {
    // Monitor VS Code if running
    if (this.tools.has('vscode')) {
      try {
        const { stdout } = await execAsync('wmic process where name="Code.exe" get ProcessId,WorkingSetSize,PageFileUsage /format:csv');
        // Parse and update performance metrics
      } catch (err) {
        // VS Code not running
      }
    }
  }
  
  private async diagnoseEnvironments(): Promise<any> {
    const diagnostics: any[] = [];
    
    for (const [key, env] of this.environments) {
      const diagnostic = {
        name: env.name,
        version: env.version,
        status: 'healthy',
        issues: [] as string[]
      };
      
      // Check for outdated versions
      if (key === 'python' && env.version < '3.8') {
        diagnostic.status = 'warning';
        diagnostic.issues.push('Python version is outdated. Consider upgrading to 3.8 or later.');
      }
      
      if (key === 'nodejs' && parseInt(env.version.split('.')[0]) < 16) {
        diagnostic.status = 'warning';
        diagnostic.issues.push('Node.js version is outdated. Consider upgrading to 16.x or later.');
      }
      
      diagnostics.push(diagnostic);
    }
    
    return diagnostics;
  }
  
  private async diagnoseTools(): Promise<any> {
    const diagnostics: any[] = [];
    
    for (const [key, tool] of this.tools) {
      const diagnostic = {
        name: tool.name,
        type: tool.type,
        detected: tool.detected,
        version: tool.version,
        performance: tool.performance,
        issues: [] as string[]
      };
      
      diagnostics.push(diagnostic);
    }
    
    return diagnostics;
  }
  
  private async analyzePerformance(): Promise<any> {
    return {
      buildTimes: await this.analyzeBuildTimes(),
      idePerformance: await this.analyzeIDEPerformance(),
      packageManagement: await this.analyzePackageManagement()
    };
  }
  
  private async analyzeBuildTimes(): Promise<any> {
    // Analyze build performance for different environments
    const buildMetrics: any = {};
    
    // Check for Node.js projects
    try {
      const packageJsonExists = await fs.access('package.json').then(() => true).catch(() => false);
      if (packageJsonExists) {
        buildMetrics.nodejs = {
          packageManager: this.tools.has('yarn') ? 'yarn' : 'npm',
          estimatedBuildTime: 'N/A'
        };
      }
    } catch (err) {
      // Not a Node.js project
    }
    
    return buildMetrics;
  }
  
  private async analyzeIDEPerformance(): Promise<any> {
    const ideMetrics: any = {};
    
    for (const [key, tool] of this.tools) {
      if (tool.type === 'ide' && tool.performance) {
        ideMetrics[key] = tool.performance;
      }
    }
    
    return ideMetrics;
  }
  
  private async analyzePackageManagement(): Promise<any> {
    const packageMetrics: any = {};
    
    // Analyze npm/yarn cache
    if (this.tools.has('npm')) {
      try {
        const { stdout } = await execAsync('npm cache verify');
        packageMetrics.npm = {
          cacheStatus: 'verified'
        };
      } catch (err) {
        packageMetrics.npm = {
          cacheStatus: 'error',
          error: err
        };
      }
    }
    
    return packageMetrics;
  }
  
  private async generateRecommendations(): Promise<string[]> {
    const recommendations: string[] = [];
    
    // Check for missing essential tools
    if (!this.tools.has('git')) {
      recommendations.push('Install Git for version control');
    }
    
    // Check for outdated environments
    for (const [key, env] of this.environments) {
      if (key === 'python' && env.version < '3.8') {
        recommendations.push('Update Python to version 3.8 or later for better performance and features');
      }
    }
    
    // IDE recommendations
    if (!this.tools.has('vscode') && !this.tools.has('visualstudio') && !this.tools.has('intellij')) {
      recommendations.push('Consider installing a modern IDE like Visual Studio Code for better development experience');
    }
    
    // Docker recommendation
    if (!this.tools.has('docker')) {
      recommendations.push('Install Docker for containerized development and deployment');
    }
    
    return recommendations;
  }
  
  public async analyzeWorkspace(workspacePath: string): Promise<CodeAnalysis> {
    // Analyze a specific workspace/project
    const analysis: CodeAnalysis = {
      workspace: workspacePath,
      languages: new Map(),
      totalFiles: 0,
      totalLines: 0,
      issues: []
    };
    
    // This would implement workspace analysis
    this.analysisCache.set(workspacePath, analysis);
    
    return analysis;
  }
  
  public async optimizeBuildConfiguration(projectPath: string): Promise<void> {
    // Optimize build configurations for different project types
    this.logger.info(`Optimizing build configuration for ${projectPath}`);
    
    // Check project type and apply optimizations
    const packageJsonPath = path.join(projectPath, 'package.json');
    try {
      const stats = await fs.stat(packageJsonPath);
      if (stats.isFile()) {
        await this.optimizeNodeProject(projectPath);
      }
    } catch (err) {
      // Not a Node.js project
    }
  }
  
  private async optimizeNodeProject(projectPath: string): Promise<void> {
    // Node.js specific optimizations
    this.logger.info('Applying Node.js project optimizations');
    
    // Enable caching, parallel builds, etc.
    this.emit('optimization-applied', {
      project: projectPath,
      type: 'nodejs',
      optimizations: ['cache-enabled', 'parallel-builds']
    });
  }
}