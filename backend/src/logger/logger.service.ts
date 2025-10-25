import { Injectable, ConsoleLogger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class LoggerService extends ConsoleLogger {
  private readonly logDir = path.join(process.cwd(), 'logs');
  private logStream: fs.WriteStream;

  private getLogFileName(): string {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `app-${date}.log`);
  }

  constructor() {
    super();
    this.initializeLogStream();
  }

  private initializeLogStream() {
    try {
      const logFile = this.getLogFileName();

      // Create logs directory if it doesn't exist
      if (!fs.existsSync(this.logDir)) {
        fs.mkdirSync(this.logDir, { recursive: true });
      }

      // Create write stream (appends to file)
      this.logStream = fs.createWriteStream(logFile, {
        flags: 'a', // append mode
        encoding: 'utf8',
      });

      this.logStream.on('error', (err) => {
        console.error('Log stream error:', err);
      });
    } catch (e) {
      console.error('Failed to initialize log stream:', e);
    }
  }

  private logToFile(level: string, message: string, context?: string) {
    if (!this.logStream) return;

    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      context: context || this.context || 'App',
      message,
      // pid: process.pid,
      // environment: process.env.NODE_ENV,
    };

    this.logStream.write(JSON.stringify(logEntry) + '\n');
  }

  override log(message: any, context?: string) {
    this.logToFile('LOG', message, context ?? this.context);
    super.log(message, context ?? this.context);
  }

  override error(message: any, trace?: string, context?: string) {
    this.logToFile('ERROR', `${message}${trace ? `\n${trace}` : ''}`, context);
    super.error(message, trace, context ?? this.context);
  }

  override warn(message: any, context?: string) {
    this.logToFile('WARN', message, context);
    super.warn(message, context ?? this.context);
  }

  override debug(message: any, context?: string) {
    this.logToFile('DEBUG', message, context);
    super.debug(message, context ?? this.context);
  }

  override verbose(message: any, context?: string) {
    this.logToFile('VERBOSE', message, context);
    super.verbose(message, context ?? this.context);
  }
  override fatal(message: any, context?: string) {
    this.logToFile('FATAL', message, context);
    super.verbose(message, context ?? this.context);
  }

  // Clean up on app shutdown
  onModuleDestroy() {
    if (this.logStream) {
      this.logStream.end();
    }
  }
}
