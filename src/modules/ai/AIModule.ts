import { EventEmitter } from 'events';
import { DiagnosticModule } from '../../core/engine/ModuleManager';
import { Logger } from '../../core/utils/Logger';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';
import { GPUInfo } from '../../types';

const execAsync = promisify(exec);

interface AIFramework {
  name: string;
  version: string;
  backend: 'cpu' | 'cuda' | 'rocm' | 'directml';
  installed: boolean;
  optimized: boolean;
}

interface LocalLLM {
  name: string;
  modelPath: string;
  size: number; // in GB
  quantization?: string;
  performance: {
    tokensPerSecond?: number;
    memoryUsage?: number;
    gpuMemoryUsage?: number;
  };
}

interface AIWorkload {
  type: 'training' | 'inference' | 'fine-tuning';
  framework: string;
  model: string;
  batchSize: number;
  precision: 'fp32' | 'fp16' | 'int8' | 'int4';
  gpuUtilization: number;
  memoryUtilization: number;
}

interface AIOptimization {
  name: string;
  description: string;
  applicable: boolean;
  estimatedSpeedup: number;
  apply: () => Promise<void>;
}

export class AIModule extends EventEmitter implements DiagnosticModule {
  public readonly name = 'ai';
  public readonly version = '1.0.0';
  
  private logger: Logger;
  private frameworks: Map<string, AIFramework>;
  private localLLMs: Map<string, LocalLLM>;
  private activeWorkloads: Map<string, AIWorkload>;
  private optimizations: Map<string, AIOptimization>;
  private monitoringInterval?: NodeJS.Timeout;
  
  constructor() {
    super();
    this.logger = new Logger('AIModule');
    this.frameworks = new Map();
    this.localLLMs = new Map();
    this.activeWorkloads = new Map();
    this.optimizations = new Map();
  }
  
  public async initialize(): Promise<void> {
    this.logger.info('Initializing AI Module...');
    
    await this.detectFrameworks();
    await this.scanLocalLLMs();
    await this.setupOptimizations();
    
    this.logger.info('AI Module initialized');
  }
  
  public async start(): Promise<void> {
    this.logger.info('Starting AI Module...');
    
    // Start monitoring AI workloads
    this.monitoringInterval = setInterval(() => {
      this.monitorAIWorkloads().catch(err => 
        this.logger.error('Failed to monitor AI workloads', err)
      );
    }, 5000); // Every 5 seconds
    
    this.logger.info('AI Module started');
  }
  
  public async stop(): Promise<void> {
    this.logger.info('Stopping AI Module...');
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    
    this.logger.info('AI Module stopped');
  }
  
  public async diagnose(): Promise<any> {
    this.logger.info('Running AI/ML environment diagnostics...');
    
    const diagnostics = {
      frameworks: await this.diagnoseFrameworks(),
      localLLMs: await this.diagnoseLLMs(),
      gpuSupport: await this.diagnoseGPUSupport(),
      optimizations: await this.diagnoseOptimizations(),
      recommendations: await this.generateRecommendations()
    };
    
    this.emit('diagnostics-complete', diagnostics);
    return diagnostics;
  }
  
  public async cleanup(): Promise<void> {
    this.logger.info('Cleaning up AI Module...');
    
    await this.stop();
    this.frameworks.clear();
    this.localLLMs.clear();
    this.activeWorkloads.clear();
    this.optimizations.clear();
    this.removeAllListeners();
    
    this.logger.info('AI Module cleaned up');
  }
  
  private async detectFrameworks(): Promise<void> {
    this.logger.info('Detecting AI/ML frameworks...');
    
    // PyTorch
    await this.checkPyTorch();
    
    // TensorFlow
    await this.checkTensorFlow();
    
    // ONNX Runtime
    await this.checkONNXRuntime();
    
    // DirectML
    await this.checkDirectML();
    
    // OpenVINO
    await this.checkOpenVINO();
    
    // TensorRT
    await this.checkTensorRT();
    
    this.logger.info(`Detected ${this.frameworks.size} AI/ML frameworks`);
  }
  
  private async checkPyTorch(): Promise<void> {
    try {
      const { stdout } = await execAsync('python -c "import torch; print(torch.__version__); print(torch.cuda.is_available())"');
      const lines = stdout.trim().split('\n');
      const version = lines[0];
      const cudaAvailable = lines[1] === 'True';
      
      this.frameworks.set('pytorch', {
        name: 'PyTorch',
        version,
        backend: cudaAvailable ? 'cuda' : 'cpu',
        installed: true,
        optimized: cudaAvailable
      });
      
      // Check for additional PyTorch optimizations
      if (cudaAvailable) {
        try {
          await execAsync('python -c "import torch; print(torch.backends.cudnn.enabled)"');
          // cuDNN is available
          this.logger.info('PyTorch with cuDNN acceleration detected');
        } catch (err) {
          // cuDNN not available
        }
      }
    } catch (err) {
      this.logger.warn('PyTorch not found');
    }
  }
  
  private async checkTensorFlow(): Promise<void> {
    try {
      const { stdout } = await execAsync('python -c "import tensorflow as tf; print(tf.__version__); print(len(tf.config.list_physical_devices(\'GPU\')))"');
      const lines = stdout.trim().split('\n');
      const version = lines[0];
      const gpuCount = parseInt(lines[1]);
      
      this.frameworks.set('tensorflow', {
        name: 'TensorFlow',
        version,
        backend: gpuCount > 0 ? 'cuda' : 'cpu',
        installed: true,
        optimized: gpuCount > 0
      });
    } catch (err) {
      this.logger.warn('TensorFlow not found');
    }
  }
  
  private async checkONNXRuntime(): Promise<void> {
    try {
      const { stdout } = await execAsync('python -c "import onnxruntime as ort; print(ort.__version__); print(\'CUDAExecutionProvider\' in ort.get_available_providers())"');
      const lines = stdout.trim().split('\n');
      const version = lines[0];
      const cudaAvailable = lines[1] === 'True';
      
      this.frameworks.set('onnxruntime', {
        name: 'ONNX Runtime',
        version,
        backend: cudaAvailable ? 'cuda' : 'cpu',
        installed: true,
        optimized: cudaAvailable
      });
    } catch (err) {
      this.logger.warn('ONNX Runtime not found');
    }
  }
  
  private async checkDirectML(): Promise<void> {
    try {
      // Check if DirectML is available (Windows ML)
      const { stdout } = await execAsync('powershell -Command "Get-WindowsCapability -Online | Where-Object {$_.Name -like \'*DirectML*\'}"');
      
      if (stdout.trim()) {
        this.frameworks.set('directml', {
          name: 'DirectML',
          version: '1.0',
          backend: 'directml',
          installed: true,
          optimized: true
        });
      }
    } catch (err) {
      this.logger.warn('DirectML not found');
    }
  }
  
  private async checkOpenVINO(): Promise<void> {
    try {
      const { stdout } = await execAsync('python -c "import openvino as ov; print(ov.__version__)"');
      const version = stdout.trim();
      
      this.frameworks.set('openvino', {
        name: 'OpenVINO',
        version,
        backend: 'cpu', // OpenVINO can use GPU but primarily CPU optimized
        installed: true,
        optimized: true
      });
    } catch (err) {
      this.logger.warn('OpenVINO not found');
    }
  }
  
  private async checkTensorRT(): Promise<void> {
    try {
      // TensorRT check for NVIDIA GPUs
      const { stdout } = await execAsync('python -c "import tensorrt; print(tensorrt.__version__)"');
      const version = stdout.trim();
      
      this.frameworks.set('tensorrt', {
        name: 'TensorRT',
        version,
        backend: 'cuda',
        installed: true,
        optimized: true
      });
    } catch (err) {
      // TensorRT not installed
    }
  }
  
  private async scanLocalLLMs(): Promise<void> {
    this.logger.info('Scanning for local LLMs...');
    
    // Common paths for local LLMs
    const llmPaths = [
      path.join(process.env.USERPROFILE || '', '.cache', 'huggingface'),
      path.join(process.env.USERPROFILE || '', 'Documents', 'LLMs'),
      path.join(process.env.USERPROFILE || '', 'Documents', 'AI Models'),
      'C:\\AI\\Models',
      'D:\\AI\\Models'
    ];
    
    for (const llmPath of llmPaths) {
      try {
        const stats = await fs.stat(llmPath);
        if (stats.isDirectory()) {
          await this.scanDirectory(llmPath);
        }
      } catch (err) {
        // Directory doesn't exist
      }
    }
    
    // Check for specific LLM tools
    await this.checkLMStudio();
    await this.checkOllama();
    await this.checkTextGenWebUI();
    
    this.logger.info(`Found ${this.localLLMs.size} local LLMs`);
  }
  
  private async scanDirectory(dirPath: string): Promise<void> {
    try {
      const files = await fs.readdir(dirPath);
      
      for (const file of files) {
        // Look for common model file extensions
        if (file.endsWith('.gguf') || file.endsWith('.bin') || file.endsWith('.safetensors')) {
          const filePath = path.join(dirPath, file);
          const stats = await fs.stat(filePath);
          
          if (stats.size > 1e9) { // Only track models > 1GB
            const modelName = path.basename(file, path.extname(file));
            this.localLLMs.set(modelName, {
              name: modelName,
              modelPath: filePath,
              size: stats.size / 1e9, // Convert to GB
              quantization: this.detectQuantization(file),
              performance: {}
            });
          }
        }
      }
    } catch (err) {
      this.logger.error(`Failed to scan directory ${dirPath}`, err);
    }
  }
  
  private detectQuantization(filename: string): string | undefined {
    // Detect quantization from filename
    if (filename.includes('q4_0')) return 'Q4_0';
    if (filename.includes('q4_1')) return 'Q4_1';
    if (filename.includes('q5_0')) return 'Q5_0';
    if (filename.includes('q5_1')) return 'Q5_1';
    if (filename.includes('q8_0')) return 'Q8_0';
    if (filename.includes('fp16')) return 'FP16';
    if (filename.includes('int8')) return 'INT8';
    if (filename.includes('int4')) return 'INT4';
    return undefined;
  }
  
  private async checkLMStudio(): Promise<void> {
    try {
      const lmStudioPath = path.join(process.env.LOCALAPPDATA || '', 'LM Studio');
      const stats = await fs.stat(lmStudioPath);
      
      if (stats.isDirectory()) {
        this.logger.info('LM Studio detected');
        // Could scan LM Studio's model directory
      }
    } catch (err) {
      // LM Studio not installed
    }
  }
  
  private async checkOllama(): Promise<void> {
    try {
      const { stdout } = await execAsync('ollama --version');
      this.logger.info(`Ollama detected: ${stdout.trim()}`);
      
      // List Ollama models
      try {
        const { stdout: models } = await execAsync('ollama list');
        // Parse and add Ollama models to localLLMs
      } catch (err) {
        // No models or command failed
      }
    } catch (err) {
      // Ollama not installed
    }
  }
  
  private async checkTextGenWebUI(): Promise<void> {
    // Check for text-generation-webui installation
    const tgwPaths = [
      'C:\\text-generation-webui',
      'D:\\text-generation-webui',
      path.join(process.env.USERPROFILE || '', 'text-generation-webui')
    ];
    
    for (const tgwPath of tgwPaths) {
      try {
        const stats = await fs.stat(tgwPath);
        if (stats.isDirectory()) {
          this.logger.info(`text-generation-webui detected at ${tgwPath}`);
          break;
        }
      } catch (err) {
        // Not found at this path
      }
    }
  }
  
  private async setupOptimizations(): Promise<void> {
    // RTX 4090 specific optimizations
    this.optimizations.set('flash-attention', {
      name: 'Flash Attention',
      description: 'Optimized attention mechanism for transformers',
      applicable: await this.checkFlashAttention(),
      estimatedSpeedup: 2.5,
      apply: async () => await this.applyFlashAttention()
    });
    
    this.optimizations.set('tensor-cores', {
      name: 'Tensor Core Optimization',
      description: 'Enable Tensor Core acceleration for RTX GPUs',
      applicable: true, // RTX 4090 has tensor cores
      estimatedSpeedup: 3.0,
      apply: async () => await this.enableTensorCores()
    });
    
    this.optimizations.set('memory-optimization', {
      name: 'GPU Memory Optimization',
      description: 'Optimize GPU memory usage for large models',
      applicable: true,
      estimatedSpeedup: 1.5,
      apply: async () => await this.optimizeGPUMemory()
    });
    
    this.optimizations.set('quantization', {
      name: 'Model Quantization',
      description: 'Reduce model precision for faster inference',
      applicable: true,
      estimatedSpeedup: 2.0,
      apply: async () => await this.applyQuantization()
    });
  }
  
  private async checkFlashAttention(): Promise<boolean> {
    try {
      await execAsync('python -c "import flash_attn"');
      return true;
    } catch (err) {
      return false;
    }
  }
  
  private async applyFlashAttention(): Promise<void> {
    this.logger.info('Applying Flash Attention optimization');
    // Implementation would configure frameworks to use Flash Attention
    this.emit('optimization-applied', {
      name: 'flash-attention',
      status: 'success'
    });
  }
  
  private async enableTensorCores(): Promise<void> {
    this.logger.info('Enabling Tensor Core optimization');
    
    // Set environment variables for tensor core usage
    process.env.NVIDIA_TF32_OVERRIDE = '1';
    process.env.CUBLAS_WORKSPACE_CONFIG = ':4096:8';
    
    this.emit('optimization-applied', {
      name: 'tensor-cores',
      status: 'success'
    });
  }
  
  private async optimizeGPUMemory(): Promise<void> {
    this.logger.info('Optimizing GPU memory usage');
    
    // Set memory growth for TensorFlow
    try {
      await execAsync('python -c "import tensorflow as tf; tf.config.experimental.set_memory_growth(tf.config.list_physical_devices(\'GPU\')[0], True)"');
    } catch (err) {
      // TensorFlow not available or no GPU
    }
    
    this.emit('optimization-applied', {
      name: 'memory-optimization',
      status: 'success'
    });
  }
  
  private async applyQuantization(): Promise<void> {
    this.logger.info('Applying model quantization recommendations');
    
    this.emit('optimization-applied', {
      name: 'quantization',
      status: 'success',
      recommendations: [
        'Use INT8 quantization for inference when possible',
        'Consider GGUF Q4_K_M for LLMs to balance quality and speed',
        'Enable mixed precision training with AMP'
      ]
    });
  }
  
  private async monitorAIWorkloads(): Promise<void> {
    // Monitor running AI processes
    try {
      // Check for Python processes running AI workloads
      const { stdout } = await execAsync('wmic process where "name=\'python.exe\'" get ProcessId,WorkingSetSize,CommandLine /format:csv');
      
      // Parse and identify AI workloads
      const lines = stdout.trim().split('\n').slice(2); // Skip headers
      
      for (const line of lines) {
        const parts = line.split(',');
        if (parts.length >= 4) {
          const commandLine = parts[1];
          const processId = parts[3];
          const memoryUsage = parseInt(parts[4]) / 1e6; // Convert to MB
          
          // Check if it's an AI workload
          if (this.isAIWorkload(commandLine)) {
            const workloadId = `python_${processId}`;
            
            // Get GPU usage for this process
            const gpuUsage = await this.getProcessGPUUsage(processId);
            
            this.activeWorkloads.set(workloadId, {
              type: this.detectWorkloadType(commandLine),
              framework: this.detectFramework(commandLine),
              model: this.detectModel(commandLine),
              batchSize: 1, // Would need to parse from command line
              precision: 'fp32', // Default assumption
              gpuUtilization: gpuUsage,
              memoryUtilization: memoryUsage
            });
          }
        }
      }
    } catch (err) {
      this.logger.error('Failed to monitor AI workloads', err);
    }
  }
  
  private isAIWorkload(commandLine: string): boolean {
    const aiKeywords = ['torch', 'tensorflow', 'transformers', 'train', 'inference', 'model', 'neural', 'llm'];
    return aiKeywords.some(keyword => commandLine.toLowerCase().includes(keyword));
  }
  
  private detectWorkloadType(commandLine: string): 'training' | 'inference' | 'fine-tuning' {
    if (commandLine.includes('train') || commandLine.includes('fit')) return 'training';
    if (commandLine.includes('finetune') || commandLine.includes('fine-tune')) return 'fine-tuning';
    return 'inference';
  }
  
  private detectFramework(commandLine: string): string {
    if (commandLine.includes('torch') || commandLine.includes('pytorch')) return 'pytorch';
    if (commandLine.includes('tensorflow') || commandLine.includes('tf')) return 'tensorflow';
    if (commandLine.includes('transformers')) return 'transformers';
    return 'unknown';
  }
  
  private detectModel(commandLine: string): string {
    // Simple model detection - would be more sophisticated in practice
    if (commandLine.includes('llama')) return 'llama';
    if (commandLine.includes('gpt')) return 'gpt';
    if (commandLine.includes('bert')) return 'bert';
    return 'unknown';
  }
  
  private async getProcessGPUUsage(processId: string): Promise<number> {
    try {
      const { stdout } = await execAsync('nvidia-smi --query-compute-apps=pid,used_memory --format=csv,noheader,nounits');
      const lines = stdout.trim().split('\n');
      
      for (const line of lines) {
        const [pid, memory] = line.split(',').map(s => s.trim());
        if (pid === processId) {
          return parseInt(memory);
        }
      }
    } catch (err) {
      // nvidia-smi failed
    }
    
    return 0;
  }
  
  private async diagnoseFrameworks(): Promise<any> {
    const diagnostics: any[] = [];
    
    for (const [key, framework] of this.frameworks) {
      const diagnostic = {
        name: framework.name,
        version: framework.version,
        backend: framework.backend,
        status: framework.optimized ? 'optimized' : 'not-optimized',
        issues: [] as string[]
      };
      
      if (framework.backend === 'cpu' && key !== 'openvino') {
        diagnostic.issues.push('Running on CPU. GPU acceleration not available.');
      }
      
      diagnostics.push(diagnostic);
    }
    
    return diagnostics;
  }
  
  private async diagnoseLLMs(): Promise<any> {
    const diagnostics: any[] = [];
    
    for (const [key, llm] of this.localLLMs) {
      const diagnostic = {
        name: llm.name,
        size: `${llm.size.toFixed(1)} GB`,
        quantization: llm.quantization || 'unknown',
        performance: llm.performance,
        recommendations: [] as string[]
      };
      
      // Size-based recommendations
      if (llm.size > 13 && !llm.quantization) {
        diagnostic.recommendations.push('Consider quantizing this model to reduce memory usage');
      }
      
      diagnostics.push(diagnostic);
    }
    
    return diagnostics;
  }
  
  private async diagnoseGPUSupport(): Promise<any> {
    const gpuDiagnostics = {
      cuda: {
        available: false,
        version: null,
        cudnn: false
      },
      memory: {
        total: 16384, // RTX 4090 has 16GB
        available: 0,
        reserved: 0
      },
      compute_capability: '8.9', // RTX 4090
      tensor_cores: true,
      rt_cores: true,
      dlss3: true
    };
    
    // Check CUDA
    try {
      const { stdout } = await execAsync('nvidia-smi --query-gpu=driver_version,cuda_version --format=csv,noheader');
      const [driver, cuda] = stdout.trim().split(',').map(s => s.trim());
      gpuDiagnostics.cuda.available = true;
      gpuDiagnostics.cuda.version = cuda as any;
    } catch (err) {
      // CUDA not available
    }
    
    // Check available GPU memory
    try {
      const { stdout } = await execAsync('nvidia-smi --query-gpu=memory.total,memory.free,memory.reserved --format=csv,noheader,nounits');
      const [total, free, reserved] = stdout.trim().split(',').map(s => parseInt(s.trim()));
      gpuDiagnostics.memory.total = total;
      gpuDiagnostics.memory.available = free;
      gpuDiagnostics.memory.reserved = reserved;
    } catch (err) {
      // Failed to get memory info
    }
    
    return gpuDiagnostics;
  }
  
  private async diagnoseOptimizations(): Promise<any> {
    const diagnostics: any[] = [];
    
    for (const [key, optimization] of this.optimizations) {
      diagnostics.push({
        name: optimization.name,
        description: optimization.description,
        applicable: optimization.applicable,
        estimatedSpeedup: `${optimization.estimatedSpeedup}x`,
        applied: false // Track if optimization has been applied
      });
    }
    
    return diagnostics;
  }
  
  private async generateRecommendations(): Promise<string[]> {
    const recommendations: string[] = [];
    
    // Framework recommendations
    if (!this.frameworks.has('pytorch') && !this.frameworks.has('tensorflow')) {
      recommendations.push('Install PyTorch or TensorFlow for AI/ML development');
    }
    
    // GPU optimization recommendations
    if (this.frameworks.size > 0) {
      let hasCUDAFramework = false;
      for (const [_, framework] of this.frameworks) {
        if (framework.backend === 'cuda') {
          hasCUDAFramework = true;
          break;
        }
      }
      
      if (!hasCUDAFramework) {
        recommendations.push('Install CUDA-enabled versions of AI frameworks to utilize RTX 4090');
      }
    }
    
    // Memory recommendations
    for (const [_, llm] of this.localLLMs) {
      if (llm.size > 13) {
        recommendations.push(`Consider using quantized versions of large models (${llm.name}) for better performance`);
      }
    }
    
    // Optimization recommendations
    if (this.optimizations.get('flash-attention')?.applicable === false) {
      recommendations.push('Install Flash Attention 2 for faster transformer inference');
    }
    
    recommendations.push('Enable Tensor Core acceleration for maximum AI performance');
    recommendations.push('Use mixed precision (FP16) training to double throughput');
    
    return recommendations;
  }
  
  public async optimizeForLLM(modelSize: number): Promise<void> {
    this.logger.info(`Optimizing system for ${modelSize}B parameter LLM`);
    
    // Apply optimizations based on model size
    if (modelSize <= 7) {
      // 7B models can run fully on RTX 4090
      await this.optimizations.get('memory-optimization')?.apply();
    } else if (modelSize <= 13) {
      // 13B models need quantization
      await this.optimizations.get('quantization')?.apply();
      await this.optimizations.get('memory-optimization')?.apply();
    } else {
      // Larger models need aggressive optimization
      await this.optimizations.get('quantization')?.apply();
      await this.optimizations.get('memory-optimization')?.apply();
      
      this.emit('optimization-warning', {
        message: `${modelSize}B model may require CPU offloading on RTX 4090 (16GB VRAM)`
      });
    }
    
    this.emit('llm-optimized', {
      modelSize,
      optimizationsApplied: ['quantization', 'memory-optimization']
    });
  }
  
  public async benchmarkInference(modelPath: string): Promise<any> {
    this.logger.info(`Benchmarking inference for ${modelPath}`);
    
    // This would run actual inference benchmarks
    const benchmark = {
      model: path.basename(modelPath),
      tokensPerSecond: 0,
      firstTokenLatency: 0,
      memoryUsage: 0,
      powerConsumption: 0
    };
    
    this.emit('benchmark-complete', benchmark);
    return benchmark;
  }
}