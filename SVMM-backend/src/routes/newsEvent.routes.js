import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  newsEventIdValidator,
  newsEventListValidator,
  createNewsEventValidator,
  updateNewsEventValidator,
} from '../validators/newsEvent.validator.js';

export function createNewsEventRoutes({ controller, authenticate, uploadImages }) {
  const router = Router();

  router.get('/', newsEventListValidator, validateRequest, controller.list);
  router.get('/:id', newsEventIdValidator, validateRequest, controller.getById);
  router.post('/', authenticate, requireRole('admin'), uploadImages,
    createNewsEventValidator, validateRequest, controller.create);
  router.patch('/:id', authenticate, requireRole('admin'), uploadImages,
    updateNewsEventValidator, validateRequest, controller.update);
  router.delete('/:id', authenticate, requireRole('admin'),
    newsEventIdValidator, validateRequest, controller.delete);

  return router;
}
