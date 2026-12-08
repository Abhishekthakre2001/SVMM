import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  createDepartmentValidator,
  deleteDepartmentValidator,
  departmentIdValidator,
  listDepartmentsValidator,
  publicDepartmentsValidator,
  updateDepartmentValidator,
} from '../validators/department.validator.js';

export function createDepartmentRoutes({ controller, authenticate }) {
  const router = Router();

  router.get('/public', publicDepartmentsValidator, validateRequest, controller.listPublic);
  router.get('/', authenticate, requireRole('admin'),
    listDepartmentsValidator, validateRequest, controller.list);
  router.get('/:id', authenticate, requireRole('admin'),
    departmentIdValidator, validateRequest, controller.getById);
  router.post('/', authenticate, requireRole('admin'),
    createDepartmentValidator, validateRequest, controller.create);
  router.patch('/:id', authenticate, requireRole('admin'),
    updateDepartmentValidator, validateRequest, controller.update);
  router.delete('/:id', authenticate, requireRole('admin'),
    deleteDepartmentValidator, validateRequest, controller.delete);

  return router;
}
