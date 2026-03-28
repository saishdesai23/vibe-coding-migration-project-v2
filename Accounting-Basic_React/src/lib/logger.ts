type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown> | undefined;
  timestamp: string;
}

function sendToTelemetry(_entry: LogEntry) {
  // Production telemetry integration point
}

function log(level: LogLevel, message: string, context?: Record<string, unknown>) {
  const entry: LogEntry = {
    level,
    message,
    context: context ?? undefined,
    timestamp: new Date().toISOString(),
  };

  if (import.meta.env.DEV) {
    console[level](entry.message, entry.context);
  }

  if (import.meta.env.PROD && (level === 'warn' || level === 'error')) {
    sendToTelemetry(entry);
  }
}

export const logger = {
  debug: (msg: string, ctx?: Record<string, unknown>) => log('debug', msg, ctx),
  info: (msg: string, ctx?: Record<string, unknown>) => log('info', msg, ctx),
  warn: (msg: string, ctx?: Record<string, unknown>) => log('warn', msg, ctx),
  error: (msg: string, ctx?: Record<string, unknown>) => log('error', msg, ctx),
};
