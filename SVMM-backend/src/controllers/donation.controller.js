import { donationService } from '../services/donation.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createDonationController(service = donationService) {
  return {
    createOrder: asyncHandler(async (req, res) => sendSuccess(
      res,
      201,
      'Donation order created',
      await service.createOrder({
        ...req.body,
        idempotencyKey: req.get('idempotency-key'),
      }),
    )),

    verifyPayment: asyncHandler(async (req, res) => sendSuccess(
      res,
      200,
      'Donation payment verified',
      await service.verifyPayment(req.body),
    )),

    webhook: asyncHandler(async (req, res) => sendSuccess(
      res,
      200,
      'Razorpay webhook received',
      await service.processWebhook({
        rawBody: req.body,
        signature: req.get('x-razorpay-signature'),
        eventId: req.get('x-razorpay-event-id'),
      }),
    )),

    list: asyncHandler(async (req, res) => {
      const { donations, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Donations loaded', donations, meta);
    }),
  };
}

export const donationController = createDonationController();
