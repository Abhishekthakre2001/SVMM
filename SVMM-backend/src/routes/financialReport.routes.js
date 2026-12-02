import { Router } from 'express';
import { financialReportController } from '../controllers/financialReport.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import { uploadFinancialReportPdf } from '../middlewares/financialReportUpload.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  createFinancialReportValidator,
  financialReportIdValidator,
  financialReportListValidator,
  updateFinancialReportValidator,
} from '../validators/financialReport.validator.js';

export function createFinancialReportRoutes({
  controller = financialReportController,
  authenticate,
}) {
  const router = Router();

  router.get('/', financialReportListValidator, validateRequest, controller.list);
  router.get('/:id', financialReportIdValidator, validateRequest, controller.getById);
  router.post(
    '/',
    authenticate,
    requireRole('admin'),
    uploadFinancialReportPdf,
    createFinancialReportValidator,
    validateRequest,
    controller.create,
  );
  router.patch(
    '/:id',
    authenticate,
    requireRole('admin'),
    uploadFinancialReportPdf,
    updateFinancialReportValidator,
    validateRequest,
    controller.update,
  );
  router.delete(
    '/:id',
    authenticate,
    requireRole('admin'),
    financialReportIdValidator,
    validateRequest,
    controller.delete,
  );
  return router;
}
