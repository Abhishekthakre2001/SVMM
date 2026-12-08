import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';

export function createDashboardRoutes({ authenticate, controller }) {
  const router = Router();
  router.get('/summary', authenticate, requireRole('admin'), controller.summary);
  return router;
}
