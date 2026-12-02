export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: any;
}

const SENSITIVE_KEYS = ['password', 'token', 'secret', 'key', 'authorization', 'cookie'];

function sanitize(obj: any): any {
  if (!obj) return obj;
  if (typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(sanitize);
  }

  const sanitized: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = sanitize(value);
    }
  }
  return sanitized;
}

class Logger {
  private formatLog(level: LogLevel, message: string, context?: any): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: sanitize(context),
    };
  }

  private printLog(entry: LogEntry) {
    const isProd = process.env.NODE_ENV === 'production';
    const logMethod =
      entry.level === LogLevel.ERROR
        ? console.error
        : entry.level === LogLevel.WARN
        ? console.warn
        : entry.level === LogLevel.DEBUG
        ? console.debug
        : console.info;

    if (isProd) {
      logMethod(JSON.stringify(entry));
    } else {
      const colors = {
        [LogLevel.DEBUG]: '\x1b[36m', // Cyan
        [LogLevel.INFO]: '\x1b[32m', // Green
        [LogLevel.WARN]: '\x1b[33m', // Yellow
        [LogLevel.ERROR]: '\x1b[31m', // Red
      };
      const resetColor = '\x1b[0m';

      let msg = `${colors[entry.level]}[${entry.level}] ${entry.timestamp}: ${entry.message}${resetColor}`;
      if (entry.context) {
        msg += `\n${JSON.stringify(entry.context, null, 2)}`;
      }
      logMethod(msg);
    }
  }

  debug(message: string, context?: any) {
    if (process.env.NODE_ENV !== 'production' || process.env.LOG_LEVEL === 'DEBUG') {
      this.printLog(this.formatLog(LogLevel.DEBUG, message, context));
    }
  }

  info(message: string, context?: any) {
    this.printLog(this.formatLog(LogLevel.INFO, message, context));
  }

  warn(message: string, context?: any) {
    this.printLog(this.formatLog(LogLevel.WARN, message, context));
  }

  error(message: string, context?: any) {
    this.printLog(this.formatLog(LogLevel.ERROR, message, context));
  }
}

export const logger = new Logger();
