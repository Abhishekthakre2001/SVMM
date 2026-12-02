import { Router } from 'express';
import { contactController } from '../controllers/contact.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { createContactValidator, listContactsValidator, updateContactValidator } from '../validators/contact.validator.js';

export function createContactRoutes({ controller = contactController, authenticate }) {
  const router = Router();
  router.post('/', createContactValidator, validateRequest, controller.create);
  router.get('/', authenticate, requireRole('admin'), listContactsValidator, validateRequest, controller.list);
  router.patch('/:id', authenticate, requireRole('admin'), updateContactValidator, validateRequest, controller.update);
  return router;
}

export default createContactRoutes;
