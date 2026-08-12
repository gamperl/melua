import { createLogger, format, transports } from 'winston';

/**
 * Structured logging for the API. `console.*` is forbidden in backend source so that
 * every record carries a level and timestamp and stays machine-readable in Cloud Run.
 */
export const logger = createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),
  transports: [new transports.Console()],
});
