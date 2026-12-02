import rateLimit from 'express-rate-limit';

const limiter = (max, message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message, errors: [] },
});

export const apiRateLimiter = limiter(300, 'Too many requests, please try again later');
export const loginRateLimiter = limiter(10, 'Too many login attempts, please try again later');
