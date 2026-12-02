import { Router } from 'express';

import { magazineController } from '../controllers/magazine.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { uploadMagazinePdf } from '../middlewares/magazineUpload.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';

import {
  createMagazineValidator,
  updateMagazineValidator,
  magazineIdValidator,
  magazineListValidator,
} from '../validators/magazine.validator.js';

export function createMagazineRoutes({
  controller = magazineController,
  authenticate,
}) {
  const router = Router();

  // Public: List magazines
  router.get(
    '/',
    magazineListValidator,
    validateRequest,
    controller.list,
  );

  // Public: Get magazine
  router.get(
    '/:id',
    magazineIdValidator,
    validateRequest,
    controller.getById,
  );

  // Admin: Upload magazine
  router.post(
    '/',
    authenticate,
    requireRole('admin'),
    uploadMagazinePdf,
    createMagazineValidator,
    validateRequest,
    controller.create,
  );

  // Admin: Update magazine
  router.patch(
    '/:id',
    authenticate,
    requireRole('admin'),
    uploadMagazinePdf,
    updateMagazineValidator,
    validateRequest,
    controller.update,
  );

  // Admin: Delete magazine
  router.delete(
    '/:id',
    authenticate,
    requireRole('admin'),
    magazineIdValidator,
    validateRequest,
    controller.delete,
  );

  return router;
}

export default createMagazineRoutes;