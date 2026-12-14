import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function createValidationMiddleware(statusCode = 422) {
  return function validate(req, res, next) {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      const errors = result.array({ onlyFirstError: true }).map(({ path, param, msg }) => ({
        field: path ?? param,
        message: msg,
      }));
      return next(new ApiError(statusCode, 'Validation failed', errors));
    }
    return next();
  };
}

export const validateRequest = createValidationMiddleware();
