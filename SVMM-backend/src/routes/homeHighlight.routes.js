import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  createHomeHighlightValidator,
  homeHighlightIdValidator,
  listHomeHighlightsValidator,
  updateHomeHighlightValidator,
} from '../validators/homeHighlight.validator.js';

export function createHomeHighlightRoutes({ controller, authenticate, uploadImage }) {
  const router = Router();

  router.get('/public', listHomeHighlightsValidator, validateRequest, controller.list);
  router.get('/', authenticate, requireRole('admin'),
    listHomeHighlightsValidator, validateRequest, controller.list);
  router.get('/:id', authenticate, requireRole('admin'),
    homeHighlightIdValidator, validateRequest, controller.getById);
  router.post('/', authenticate, requireRole('admin'), uploadImage,
    createHomeHighlightValidator, validateRequest, controller.create);
  router.patch('/:id', authenticate, requireRole('admin'), uploadImage,
    updateHomeHighlightValidator, validateRequest, controller.update);
  router.delete('/:id', authenticate, requireRole('admin'),
    homeHighlightIdValidator, validateRequest, controller.delete);

  return router;
}
