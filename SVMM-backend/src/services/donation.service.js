import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { environment } from '../config/environment.js';
import { pool as databasePool } from '../config/database.js';
import { logger } from '../config/logger.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';
import {
  sendDonationOrganizerNotification,
  sendDonationReceipt,
} from './donationMail.service.js';

const razorpayClient = environment.razorpay.keyId && environment.razorpay.keySecret
  ? new Razorpay({
    key_id: environment.razorpay.keyId,
    key_secret: environment.razorpay.keySecret,
  })
  : null;

function amountToPaise(amount) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(amount));
  if (!match) return NaN;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(paise) ? paise : NaN;
}

function signatureMatches(secret, message, signature) {
  if (typeof signature !== 'string' || !/^[a-fA-F0-9]{64}$/.test(signature)) return false;
  const expected = crypto.createHmac('sha256', secret).update(message).digest();
  const actual = Buffer.from(signature, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function sameIntent(intent, fields, amountPaise) {
  const dateOfBirth = intent.date_of_birth instanceof Date
    ? intent.date_of_birth.toISOString().slice(0, 10)
    : String(intent.date_of_birth ?? '').slice(0, 10);
  return intent.donor_name === fields.name
    && intent.email === fields.email
    && intent.mobile === fields.mobile
    && intent.pan === fields.pan
    && dateOfBirth === fields.dateOfBirth
    && Number(intent.country_id) === 1
    && Number(intent.state_id) === Number(fields.stateId)
    && Number(intent.district_id) === Number(fields.districtId)
    && intent.street === fields.street
    && intent.pin_code === fields.pinCode
    && intent.purpose === fields.purpose
    && Number(intent.amount_paise) === amountPaise
    && intent.currency === 'INR';
}

function paymentResult(result) {
  if (result.status === 'not_found') {
    throw new ApiError(404, 'Donation was not found for this Razorpay order');
  }
  if (result.status === 'conflict') {
    throw new ApiError(409, 'This donation has already been paid with a different payment');
  }
  return { donationId: result.donationId, paymentStatus: 'paid' };
}

function isDuplicateError(error) {
  return error?.code === 'ER_DUP_ENTRY';
}

export function createDonationService({
  pool = databasePool,
  model = models.donations,
  gateway = razorpayClient,
  keyId = environment.razorpay.keyId,
  keySecret = environment.razorpay.keySecret,
  webhookSecret = environment.razorpay.webhookSecret,
  receiptSender = sendDonationReceipt,
  organizerNotifier = sendDonationOrganizerNotification,
} = {}) {
  async function saveOrder(intent, order) {
    try {
      const saved = await model.attachOrder(pool, intent.id, order.id);
      if (!saved) {
        const latest = await model.findById(pool, intent.id);
        if (latest?.razorpay_order_id !== order.id) {
          throw new Error('Order could not be attached to its donation intent');
        }
      }
    } catch (error) {
      logger.error('Razorpay order requires reconciliation', {
        donationId: String(intent.id),
        orderId: order.id,
        receipt: intent.order_receipt ?? intent.receipt,
        code: error.code,
      });
      throw new ApiError(503, 'Donation order is being reconciled; retry the request');
    }

    return {
      donationId: String(intent.id),
      keyId,
      orderId: order.id,
      amount: Number(order.amount),
      currency: order.currency,
    };
  }

  async function findOrderByReceipt(intent) {
    let response;
    try {
      response = await gateway.orders.all({
        receipt: intent.order_receipt ?? intent.receipt,
        count: 100,
      });
    } catch {
      throw new ApiError(503, 'Unable to reconcile the donation order; retry the request');
    }
    const receipt = intent.order_receipt ?? intent.receipt;
    const orders = Array.isArray(response?.items) ? response.items : [];
    const matches = orders.filter((order) => order.receipt === receipt);
    if (matches.length > 1) {
      logger.error('Multiple Razorpay orders found for donation receipt', {
        donationId: String(intent.id),
        receipt,
        count: matches.length,
        orderIds: matches
          .map((order) => order.id)
          .filter((id) => typeof id === 'string')
          .slice(0, 10),
      });
      throw new ApiError(503, 'Donation order requires reconciliation');
    }
    return matches[0] ?? null;
  }

  function validateCreatedOrder(order, intent) {
    if (
      !order
      || typeof order.id !== 'string'
      || !order.id
      || Number(order.amount) !== Number(intent.amount_paise ?? intent.amountPaise)
      || order.currency !== (intent.currency ?? 'INR')
      || order.receipt !== (intent.order_receipt ?? intent.receipt)
    ) {
      throw new ApiError(502, 'Razorpay returned an invalid donation order');
    }
  }

  async function confirmCapturedPayment({ orderId, paymentId, connection } = {}) {
    if (!gateway) throw new ApiError(503, 'Online donations are not configured');

    const donation = await model.findByOrderId(connection ?? pool, orderId);
    if (!donation) throw new ApiError(404, 'Donation was not found for this Razorpay order');

    let payment;
    try {
      payment = await gateway.payments.fetch(paymentId);
    } catch {
      throw new ApiError(502, 'Unable to verify payment with Razorpay');
    }
    if (
      payment.order_id !== donation.razorpay_order_id
      || Number(payment.amount) !== Number(donation.amount_paise)
      || payment.currency !== donation.currency
    ) {
      throw new ApiError(400, 'Payment details do not match the donation');
    }
    if (payment.status !== 'captured') {
      throw new ApiError(409, 'Payment has not been captured yet');
    }


    let result;

    try {
      result = connection
        ? await model.confirmCapturedPaymentInTransaction(
          connection,
          { orderId, paymentId },
        )
        : await model.confirmCapturedPayment(
          pool,
          { orderId, paymentId },
        );
    } catch (error) {
      if (isDuplicateError(error)) {
        throw new ApiError(
          409,
          'This payment is already associated with another donation',
        );
      }
      throw error;
    }

    if (result.status === 'paid') {
      try {
        const donation = await model.findByIdWithLocation(
          pool,
          result.donationId,
        );

        if (donation) {
          const donationEmailData = {
            ...donation,
            amount: Number(donation.amount_paise) / 100,
            razorpay_payment_id: paymentId,
            payment_status: 'PAID',
          };
          try {
            await receiptSender(donationEmailData);
          } catch (error) {
            logger.error('Donation receipt email failed', {
              donationId: String(donation.id),
              code: error.code,
            });
          }
          try {
            await organizerNotifier(donationEmailData);
          } catch (error) {
            logger.error('Donation organizer notification failed', {
              donationId: String(donation.id),
              code: error.code,
            });
          }
        }
      } catch (error) {
        logger.error('Donation email details could not be loaded', {
          donationId: String(result.donationId),
          code: error.code,
        });
      }
    }

    return paymentResult(result);

  }

  return {
    async createOrder(fields) {
      if (!gateway || !keyId || !keySecret) {
        throw new ApiError(503, 'Online donations are not configured');
      }

      const amountPaise = amountToPaise(fields.amount);
      if (!Number.isSafeInteger(amountPaise) || amountPaise < 100) {
        throw new ApiError(422, 'Donation amount is invalid');
      }
      const validLocation = await model.isValidLocation(pool, {
        stateId: fields.stateId,
        districtId: fields.districtId,
        countryId: 1,
      });
      if (!validLocation) {
        throw new ApiError(422, 'Selected state and district are invalid');
      }
      const idempotencyKeyHash = fields.idempotencyKey
        ? crypto.createHash('sha256').update(fields.idempotencyKey).digest('hex')
        : null;
      const intentData = {
        ...fields,
        amountPaise,
        currency: 'INR',
        receipt: `svmm_${crypto.randomUUID().replaceAll('-', '')}`,
        idempotencyKeyHash,
      };
      delete intentData.idempotencyKey;

      const intent = await model.createIntent(pool, intentData);
      if (intent.reused && !sameIntent(intent, fields, amountPaise)) {
        throw new ApiError(409, 'Idempotency key was already used for a different donation');
      }

      const claim = await model.claimOrderCreation(pool, intent.id);
      if (!claim) throw new ApiError(404, 'Donation order intent was not found');
      if (claim.intent.razorpay_order_id) {
        return {
          donationId: String(claim.intent.id),
          keyId,
          orderId: claim.intent.razorpay_order_id,
          amount: Number(claim.intent.amount_paise),
          currency: claim.intent.currency,
        };
      }

      let order;
      if (!claim.claimed) {
        order = await findOrderByReceipt(claim.intent);
        if (!order) {
          throw new ApiError(503, 'Donation order is being reconciled; retry the request');
        }
      } else {
        try {
          order = await gateway.orders.create({
            amount: amountPaise,
            currency: 'INR',
            receipt: claim.intent.order_receipt ?? claim.intent.receipt,
          });
        } catch (error) {
          if (Number.isInteger(error?.statusCode)) {
            try {
              await model.resetOrderCreation(pool, claim.intent.id);
            } catch (resetError) {
              logger.error('Donation order retry state could not be reset', {
                donationId: String(claim.intent.id),
                code: resetError.code,
              });
            }
            throw new ApiError(
              error.statusCode === 401 ? 401 : 500,
              error.statusCode === 401
                ? 'Razorpay authentication failed'
                : 'Unable to create Razorpay order',
            );
          }
          logger.warn('Razorpay order creation result is uncertain', {
            donationId: String(claim.intent.id),
            receipt: claim.intent.order_receipt ?? claim.intent.receipt,
            code: error?.code,
          });
          throw new ApiError(503, 'Razorpay order result is uncertain; retry the request');
        }
      }

      try {
        validateCreatedOrder(order, claim.intent);
      } catch (error) {
        if (order?.id) {
          logger.error('Razorpay order response requires reconciliation', {
            donationId: String(claim.intent.id),
            orderId: order.id,
            receipt: claim.intent.order_receipt ?? claim.intent.receipt,
          });
        }
        throw error;
      }
      return saveOrder(claim.intent, order);
    },

    async verifyPayment(fields) {
      if (!gateway || !keySecret) {
        throw new ApiError(503, 'Online donations are not configured');
      }
      const donation = await model.findById(pool, fields.donationId);
      if (!donation) throw new ApiError(404, 'Donation was not found');
      if (donation.razorpay_order_id !== fields.razorpay_order_id) {
        throw new ApiError(400, 'Payment order does not match the donation');
      }
      if (!signatureMatches(
        keySecret,
        `${fields.razorpay_order_id}|${fields.razorpay_payment_id}`,
        fields.razorpay_signature,
      )) {
        throw new ApiError(400, 'Payment signature is invalid');
      }
      return confirmCapturedPayment({
        orderId: fields.razorpay_order_id,
        paymentId: fields.razorpay_payment_id,
      });
    },

    async listStates() {
      return model.listStates(pool, 1);
    },

    async listDistricts(stateId) {
      return model.listDistricts(pool, stateId, 1);
    },

    async confirmCapturedPayment(fields) {
      return confirmCapturedPayment(fields);
    },

    async processWebhook({ rawBody, signature, eventId } = {}) {
      if (!webhookSecret) {
        throw new ApiError(503, 'Razorpay webhooks are not configured');
      }
      if (!Buffer.isBuffer(rawBody) || rawBody.length === 0) {
        throw new ApiError(400, 'Webhook request body is missing or invalid');
      }
      if (!signatureMatches(webhookSecret, rawBody, signature)) {
        throw new ApiError(400, 'Webhook signature is invalid');
      }
      if (
        typeof eventId !== 'string'
        || !/^[A-Za-z0-9._:-]{1,128}$/.test(eventId)
      ) {
        throw new ApiError(400, 'Razorpay event ID is missing or invalid');
      }

      let event;
      try {
        event = JSON.parse(rawBody.toString('utf8'));
      } catch {
        throw new ApiError(400, 'Webhook request body is malformed');
      }
      if (!event || typeof event !== 'object' || Array.isArray(event)) {
        throw new ApiError(400, 'Webhook request body is invalid');
      }

      const isCapturedEvent = event.event === 'payment.captured';
      const eventType = typeof event.event === 'string' && event.event.length <= 100
        ? event.event
        : 'unknown';
      let paymentId;
      let orderId;
      if (isCapturedEvent) {
        const payment = event.payload?.payment?.entity;
        paymentId = payment?.id;
        orderId = payment?.order_id;
        if (
          typeof paymentId !== 'string'
          || paymentId.length === 0
          || paymentId.length > 64
          || typeof orderId !== 'string'
          || orderId.length === 0
          || orderId.length > 64
        ) {
          throw new ApiError(400, 'Captured payment webhook is missing payment identifiers');
        }
      }

      const processed = await model.withWebhookEvent(
        pool,
        { eventId, eventType },
        async (connection) => {
          if (!isCapturedEvent) return { ignored: true };
          return confirmCapturedPayment({ orderId, paymentId, connection });
        },
      );
      return {
        processed: !processed.duplicate,
        duplicate: processed.duplicate,
        ...(processed.result ?? {}),
      };
    },

    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const status = query.status || undefined;
      if (status && !['pending', 'paid'].includes(status)) {
        throw new ApiError(422, 'Invalid payment status filter', [
          { field: 'status', message: 'Status must be pending or paid' },
        ]);
      }
      const { rows, total } = await model.list(pool, {
        limit,
        offset,
        search,
        status,
      });
      return {
        donations: rows,
        meta: {
          page,
          limit,
          totalRecords: total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  };
}

export const donationService = createDonationService();
