import { Router } from 'express';
import { videoGalleryController } from '../controllers/videoGallery.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  createVideoValidator,
  updateVideoValidator,
  videoIdValidator,
  videoListValidator,
} from '../validators/videoGallery.validator.js';

export function createVideoGalleryRoutes({
  controller = videoGalleryController,
  authenticate,
}) {
  const router = Router();

  router.get('/gallery-videos', videoListValidator, validateRequest, controller.list);
  router.get('/gallery-videos/:id', videoIdValidator, validateRequest, controller.getById);
  router.post('/gallery-videos', authenticate, requireRole('admin'),
    createVideoValidator, validateRequest, controller.create);
  router.patch('/gallery-videos/:id', authenticate, requireRole('admin'),
    updateVideoValidator, validateRequest, controller.update);
  router.delete('/gallery-videos/:id', authenticate, requireRole('admin'),
    videoIdValidator, validateRequest, controller.delete);

  return router;
}

export default createVideoGalleryRoutes;
