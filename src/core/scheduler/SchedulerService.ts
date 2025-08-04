import { EventEmitter } from 'events';
import { Logger } from '../utils/Logger';

interface ScheduledTask {
  id: string;
  name: string;
  interval: number;
  lastRun?: Date;
  nextRun: Date;
  enabled: boolean;
  handler: () => Promise<void>;
  timer?: NodeJS.Timeout;
}

export class SchedulerService extends EventEmitter {
  private logger: Logger;
  private tasks: Map<string, ScheduledTask>;
  private isRunning: boolean = false;

  constructor() {
    super();
    this.logger = new Logger('SchedulerService');
    this.tasks = new Map();
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Scheduler Service...');
    
    // Register default tasks
    this.registerDefaultTasks();
    
    this.logger.info('Scheduler Service initialized');
  }

  public async start(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn('Scheduler is already running');
      return;
    }

    this.logger.info('Starting Scheduler Service...');
    this.isRunning = true;
    
    // Start all enabled tasks
    for (const [id, task] of this.tasks) {
      if (task.enabled) {
        this.startTask(task);
      }
    }
    
    this.logger.info('Scheduler Service started');
  }

  public async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    this.logger.info('Stopping Scheduler Service...');
    this.isRunning = false;
    
    // Stop all tasks
    for (const [id, task] of this.tasks) {
      this.stopTask(task);
    }
    
    this.logger.info('Scheduler Service stopped');
  }

  public registerTask(
    id: string,
    name: string,
    interval: number,
    handler: () => Promise<void>,
    enabled: boolean = true
  ): void {
    if (this.tasks.has(id)) {
      this.logger.warn(`Task ${id} already exists`);
      return;
    }

    const task: ScheduledTask = {
      id,
      name,
      interval,
      nextRun: new Date(Date.now() + interval),
      enabled,
      handler
    };

    this.tasks.set(id, task);
    this.logger.info(`Task ${name} registered`);

    if (this.isRunning && enabled) {
      this.startTask(task);
    }
  }

  public unregisterTask(id: string): void {
    const task = this.tasks.get(id);
    if (task) {
      this.stopTask(task);
      this.tasks.delete(id);
      this.logger.info(`Task ${task.name} unregistered`);
    }
  }

  public enableTask(id: string): void {
    const task = this.tasks.get(id);
    if (task && !task.enabled) {
      task.enabled = true;
      if (this.isRunning) {
        this.startTask(task);
      }
    }
  }

  public disableTask(id: string): void {
    const task = this.tasks.get(id);
    if (task && task.enabled) {
      task.enabled = false;
      this.stopTask(task);
    }
  }

  public getTask(id: string): ScheduledTask | undefined {
    return this.tasks.get(id);
  }

  public getTasks(): ScheduledTask[] {
    return Array.from(this.tasks.values());
  }

  private startTask(task: ScheduledTask): void {
    if (task.timer) {
      return; // Task already running
    }

    const runTask = async () => {
      try {
        this.logger.debug(`Running task: ${task.name}`);
        task.lastRun = new Date();
        
        await task.handler();
        
        task.nextRun = new Date(Date.now() + task.interval);
        this.emit('task-completed', task.name);
      } catch (error) {
        this.logger.error(`Task ${task.name} failed`, error);
        this.emit('task-error', { task: task.name, error });
      }
    };

    // Run immediately if needed
    const timeUntilNextRun = task.nextRun.getTime() - Date.now();
    if (timeUntilNextRun <= 0) {
      runTask();
    }

    // Set up recurring execution
    task.timer = setInterval(runTask, task.interval);
    this.logger.info(`Task ${task.name} started`);
  }

  private stopTask(task: ScheduledTask): void {
    if (task.timer) {
      clearInterval(task.timer);
      task.timer = undefined;
      this.logger.info(`Task ${task.name} stopped`);
    }
  }

  private registerDefaultTasks(): void {
    // System health check every 5 minutes
    this.registerTask(
      'system-health',
      'System Health Check',
      5 * 60 * 1000,
      async () => {
        // This will be implemented to perform system health checks
        this.logger.debug('Performing system health check');
      }
    );

    // Clean temporary files every hour
    this.registerTask(
      'temp-cleanup',
      'Temporary Files Cleanup',
      60 * 60 * 1000,
      async () => {
        // This will be implemented to clean temporary files
        this.logger.debug('Cleaning temporary files');
      }
    );

    // Update check every 24 hours
    this.registerTask(
      'update-check',
      'Update Check',
      24 * 60 * 60 * 1000,
      async () => {
        // This will be implemented to check for updates
        this.logger.debug('Checking for updates');
      }
    );

    // Performance optimization every 30 minutes
    this.registerTask(
      'performance-optimize',
      'Performance Optimization',
      30 * 60 * 1000,
      async () => {
        // This will be implemented to optimize performance
        this.logger.debug('Optimizing system performance');
      }
    );

    // Battery optimization every 15 minutes (if on battery)
    this.registerTask(
      'battery-optimize',
      'Battery Optimization',
      15 * 60 * 1000,
      async () => {
        // This will be implemented to optimize battery usage
        this.logger.debug('Optimizing battery usage');
      }
    );
  }

  public async shutdown(): Promise<void> {
    await this.stop();
    this.tasks.clear();
    this.removeAllListeners();
    this.logger.info('Scheduler Service shut down');
  }
}