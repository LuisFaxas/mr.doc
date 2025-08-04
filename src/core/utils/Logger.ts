import * as winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';

export class Logger {
  private logger: winston.Logger;
  private static logDir: string = path.join(process.cwd(), 'data', 'logs');

  constructor(private context: string) {
    // Ensure log directory exists
    if (!fs.existsSync(Logger.logDir)) {
      fs.mkdirSync(Logger.logDir, { recursive: true });
    }

    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json()
      ),
      defaultMeta: { service: 'mrdoc', context: this.context },
      transports: [
        // Write all logs to file
        new winston.transports.File({
          filename: path.join(Logger.logDir, 'error.log'),
          level: 'error',
          maxsize: 10485760, // 10MB
          maxFiles: 5
        }),
        new winston.transports.File({
          filename: path.join(Logger.logDir, 'combined.log'),
          maxsize: 10485760, // 10MB
          maxFiles: 10
        })
      ]
    });

    // Also log to console in development
    if (process.env.NODE_ENV !== 'production') {
      this.logger.add(new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple(),
          winston.format.printf(({ level, message, context, timestamp }) => {
            return `${timestamp} [${context}] ${level}: ${message}`;
          })
        )
      }));
    }
  }

  public debug(message: string, ...meta: any[]): void {
    this.logger.debug(message, ...meta);
  }

  public info(message: string, ...meta: any[]): void {
    this.logger.info(message, ...meta);
  }

  public warn(message: string, ...meta: any[]): void {
    this.logger.warn(message, ...meta);
  }

  public error(message: string, error?: any): void {
    if (error instanceof Error) {
      this.logger.error(message, { error: error.message, stack: error.stack });
    } else {
      this.logger.error(message, error);
    }
  }

  public log(level: string, message: string, ...meta: any[]): void {
    this.logger.log(level, message, ...meta);
  }

  public static clearLogs(): void {
    const files = fs.readdirSync(Logger.logDir);
    files.forEach(file => {
      if (file.endsWith('.log')) {
        fs.unlinkSync(path.join(Logger.logDir, file));
      }
    });
  }
}