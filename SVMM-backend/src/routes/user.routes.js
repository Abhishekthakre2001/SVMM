import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { listUsersValidator, updateUserValidator, userIdValidator } from '../validators/user.validator.js';

export function createUserRoutes({ controller = userController, authenticate }) {
  const router = Router();
  router.use(authenticate, requireRole('admin'));
  router.get('/', listUsersValidator, validateRequest, controller.list);
  router.get('/:id', userIdValidator, validateRequest, controller.get);
  router.patch('/:id', updateUserValidator, validateRequest, controller.update);
  router.delete('/:id', userIdValidator, validateRequest, controller.deactivate);
  return router;
}

export default createUserRoutes;
