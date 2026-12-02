import winston from 'winston';
import { environment } from './environment.js';

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

export const logger = winston.createLogger({
  level: environment.logLevel,
  format: logFormat,
  defaultMeta: { service: 'svmm-backend' },
  transports: [new winston.transports.Console()],
});
