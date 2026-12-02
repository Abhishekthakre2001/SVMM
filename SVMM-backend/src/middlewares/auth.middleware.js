import { logger } from '../config/logger.js';
import { environment } from '../config/environment.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/jwt.js';

export function createAuthMiddleware({ users = models.users, pool }) {
  return async function authenticate(req, res, next) {
    const authorization = req.get('authorization');
    if (!authorization?.startsWith('Bearer ')) {
      return next(new ApiError(401, 'Authentication required'));
    }

    let payload;
    try {
      payload = verifyAccessToken(authorization.slice(7));
    } catch (error) {
      logger.warn('Authentication token rejected', { reason: error.name });
      return next(new ApiError(401, 'Invalid or expired access token'));
    }
    try {
      const user = await users.findById(pool, payload.sub);
      if (!user || user.status !== 'active') {
        return next(new ApiError(401, 'Authentication required'));
      }
      req.user = user;
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to access this resource'));
    }
    return next();
  };
}

export function requireTrustedOrigin(req, res, next) {
  const origin = req.get('origin');
  if (!origin || !environment.corsOrigins.includes(origin)) {
    return next(new ApiError(403, 'A trusted browser origin is required'));
  }
  return next();
}
