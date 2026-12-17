import { Router } from 'express';
import { requireRole } from '../middlewares/auth.middleware.js';
import {
  createValidationMiddleware,
  validateRequest,
} from '../middlewares/validation.middleware.js';
import {
  createDonationOrderValidator,
  listDonationDistrictsValidator,
  listDonationsValidator,
  verifyDonationPaymentValidator,
} from '../validators/donation.validator.js';

const validatePaymentRequest = createValidationMiddleware(400);

export function createDonationRoutes({ authenticate, controller }) {
  const router = Router();
  router.post('/webhook', controller.webhook);
  router.get('/locations/states', controller.states);
  router.get(
    '/locations/districts',
    listDonationDistrictsValidator,
    validateRequest,
    controller.districts,
  );
  router.post('/orders', createDonationOrderValidator, validateRequest, controller.createOrder);
  router.post(
    '/verify',
    verifyDonationPaymentValidator,
    validatePaymentRequest,
    controller.verifyPayment,
  );
  router.get(
    '/',
    authenticate,
    requireRole('admin'),
    listDonationsValidator,
    validateRequest,
    controller.list,
  );
  return router;
}
