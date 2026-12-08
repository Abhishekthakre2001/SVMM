import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  createDoctorValidator,
  doctorIdValidator,
  listDoctorsValidator,
  publicDoctorsValidator,
  updateDoctorValidator,
} from '../validators/doctor.validator.js';

export function createDoctorRoutes({ controller, authenticate, uploadProfileImage }) {
  const router = Router();

  router.get('/public', publicDoctorsValidator, validateRequest, controller.listPublic);
  router.get('/', authenticate, requireRole('admin'),
    listDoctorsValidator, validateRequest, controller.list);
  router.get('/:id', authenticate, requireRole('admin'),
    doctorIdValidator, validateRequest, controller.getById);
  router.post('/', authenticate, requireRole('admin'), uploadProfileImage,
    createDoctorValidator, validateRequest, controller.create);
  router.patch('/:id', authenticate, requireRole('admin'), uploadProfileImage,
    updateDoctorValidator, validateRequest, controller.update);
  router.delete('/:id', authenticate, requireRole('admin'),
    doctorIdValidator, validateRequest, controller.delete);

  return router;
}
