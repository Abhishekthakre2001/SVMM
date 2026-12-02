import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array({ onlyFirstError: true }).map(({ path, param, msg }) => ({
      field: path ?? param,
      message: msg,
    }));
    return next(new ApiError(422, 'Validation failed', errors));
  }
  return next();
}
