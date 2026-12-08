import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';

import {
  createJivBhaveJeevanSevaValidator,
  listJivBhaveJeevanSevaValidator,
  updateJivBhaveJeevanSevaValidator,
} from '../validators/jivBhaveJeevanSeva.validator.js';

export function createJivBhaveJeevanSevaRoutes({
  controller,
  authenticate,
}) {
  const router = Router();

  // Public submission
  router.post(
    '/',
    createJivBhaveJeevanSevaValidator,
    validateRequest,
    controller.create,
  );

  // Admin listing
  router.get(
    '/',
    authenticate,
    requireRole('admin'),
    listJivBhaveJeevanSevaValidator,
    validateRequest,
    controller.list,
  );

  // Admin update
  router.patch(
    '/:id',
    authenticate,
    requireRole('admin'),
    updateJivBhaveJeevanSevaValidator,
    validateRequest,
    controller.update,
  );

  return router;
}