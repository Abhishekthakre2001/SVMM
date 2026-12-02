import { Router } from 'express';
import { bulletinController } from '../controllers/bulletin.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { uploadBulletinPdf } from '../middlewares/contentUpload.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  bulletinIdValidator,
  bulletinListValidator,
  createBulletinValidator,
  updateBulletinValidator,
} from '../validators/bulletin.validator.js';

export function createBulletinRoutes({
  controller = bulletinController,
  authenticate,
}) {
  const router = Router();

  router.get('/', bulletinListValidator, validateRequest, controller.list);
  router.get('/:id', bulletinIdValidator, validateRequest, controller.getById);
  router.post('/', authenticate, requireRole('admin'), uploadBulletinPdf,
    createBulletinValidator, validateRequest, controller.create);
  router.patch('/:id', authenticate, requireRole('admin'), uploadBulletinPdf,
    updateBulletinValidator, validateRequest, controller.update);
  router.delete('/:id', authenticate, requireRole('admin'),
    bulletinIdValidator, validateRequest, controller.delete);

  return router;
}
