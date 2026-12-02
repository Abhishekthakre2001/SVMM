import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { loginRateLimiter } from '../middlewares/rateLimiter.middleware.js';
import { requireTrustedOrigin } from '../middlewares/auth.middleware.js';
import { changePasswordValidator, loginValidator, registerValidator } from '../validators/auth.validator.js';

export function createAuthRoutes({ controller = authController, authenticate }) {
  const router = Router();
  router.post('/register', registerValidator, validateRequest, controller.register);
  router.post('/login', loginRateLimiter, loginValidator, validateRequest, controller.login);
  router.post('/refresh-token', requireTrustedOrigin, controller.refresh);
  router.post('/logout', requireTrustedOrigin, controller.logout);
  router.get('/profile', authenticate, controller.profile);
  router.patch('/change-password', authenticate, changePasswordValidator, validateRequest, controller.changePassword);
  return router;
}

export default createAuthRoutes;
