import { logger } from '../config/logger.js';
import { environment } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, res, next) {
  next(new ApiError(404, 'Route not found'));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode ?? 500;
  let message = error.message ?? 'Internal server error';
  let errors = error.errors ?? [];

  if (error.name === 'MulterError') {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 422;
    message = error.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded image must not exceed 5 MB'
      : 'Invalid image upload';
    errors = [];
  } else if (error.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'A record with the provided unique value already exists';
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body exceeds the allowed size';
  } else if (!(error instanceof ApiError)) {
    logger.error('Unhandled API error', {
      method: req.method,
      path: req.path,
      code: error.code,
    });
    statusCode = 500;
    message = 'Internal server error';
    errors = [];
  }

  if (environment.nodeEnv === 'development' && statusCode === 500) {
    errors = [{ message: error.message }];
  }
  return res.status(statusCode).json({ success: false, message, errors });
}
