import { describe, expect, it, jest } from '@jest/globals';
import crypto from 'node:crypto';
import { createDonationService } from '../src/services/donation.service.js';

const keySecret = 'test-razorpay-key-secret';
const webhookSecret = 'test-razorpay-webhook-secret';
const donor = {
  name: 'Jamie Lee',
  email: 'jamie@example.com',
  mobile: '9876543210',
  pan: 'ABCDE1234F',
  dateOfBirth: '1990-04-12',
  stateId: '1',
  districtId: '2',
  street: '12 Park Street',
  pinCode: '440001',
  purpose: 'Patient care',
  amount: 125,
};

function checkoutSignature(orderId, paymentId) {
  return crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function signedWebhook(event, eventId = 'evt_123') {
  const rawBody = Buffer.from(JSON.stringify(event));
  return {
    rawBody,
    eventId,
    signature: crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex'),
  };
}

function donation(overrides = {}) {
  return {
    id: '18',
    amount_paise: '12500',
    currency: 'INR',
    razorpay_order_id: 'order_123',
    razorpay_payment_id: null,
    payment_status: 'pending',
    ...overrides,
  };
}

function capturedEvent(overrides = {}) {
  return {
    event: 'payment.captured',
    payload: {
      payment: {
        entity: { id: 'pay_123', order_id: 'order_123', ...overrides },
      },
    },
  };
}

function orderIntent(overrides = {}) {
  return {
    id: '18',
    donor_name: donor.name,
    email: donor.email,
    mobile: donor.mobile,
    pan: donor.pan,
    date_of_birth: donor.dateOfBirth,
    country_id: 1,
    state_id: donor.stateId,
    district_id: donor.districtId,
    street: donor.street,
    pin_code: donor.pinCode,
    purpose: donor.purpose,
    amount_paise: 12500,
    currency: 'INR',
    receipt: 'svmm_testreceipt',
    order_receipt: 'svmm_testreceipt',
    razorpay_order_id: null,
    order_creation_status: 'pending',
    ...overrides,
  };
}

function createOrderFixture({
  existingIntent = false,
  intent = orderIntent(),
  createIntentError,
  attachOrder = jest.fn().mockResolvedValue(true),
  ordersCreate = jest.fn().mockResolvedValue({
    id: 'order_123',
    amount: 12500,
    currency: 'INR',
    receipt: 'svmm_testreceipt',
  }),
  ordersAll = jest.fn().mockResolvedValue({ items: [] }),
} = {}) {
  const model = {
    isValidLocation: jest.fn().mockResolvedValue(true),
    createIntent: jest.fn().mockImplementation(async (_pool, fields) => {
      if (createIntentError) throw createIntentError;
      return {
        ...fields,
        ...intent,
        id: intent.id,
        reused: existingIntent,
      };
    }),
    claimOrderCreation: jest.fn().mockResolvedValue({
      intent,
      claimed: !existingIntent,
    }),
    attachOrder,
    resetOrderCreation: jest.fn().mockResolvedValue(undefined),
    findById: jest.fn(),
  };
  const gateway = {
    orders: { create: ordersCreate, all: ordersAll },
    payments: { fetch: jest.fn() },
  };
  const receiptSender = jest.fn().mockResolvedValue(undefined);
  const organizerNotifier = jest.fn().mockResolvedValue(undefined);
  return {
    model,
    gateway,
    receiptSender,
    organizerNotifier,
    service: createDonationService({
      pool: {},
      model,
      gateway,
      keyId: 'rzp_test_public',
      keySecret,
      webhookSecret,
      receiptSender,
      organizerNotifier,
    }),
  };
}

function createPaymentFixture({
  record = donation(),
  payment = {
    order_id: 'order_123',
    amount: 12500,
    currency: 'INR',
    status: 'captured',
  },
  confirmation = { status: 'paid', donationId: '18' },
} = {}) {
  const model = {
    findById: jest.fn().mockResolvedValue(record),
    findByIdWithLocation: jest.fn().mockResolvedValue(record),
    findByOrderId: jest.fn().mockResolvedValue(record),
    confirmCapturedPayment: jest.fn().mockResolvedValue(confirmation),
    confirmCapturedPaymentInTransaction: jest.fn().mockResolvedValue(confirmation),
    withWebhookEvent: jest.fn(async (_pool, _event, work) => ({
      duplicate: false,
      result: await work({}),
    })),
    list: jest.fn(),
  };
  const gateway = {
    orders: { create: jest.fn(), all: jest.fn() },
    payments: { fetch: jest.fn().mockResolvedValue(payment) },
  };
  const receiptSender = jest.fn().mockResolvedValue(undefined);
  const organizerNotifier = jest.fn().mockResolvedValue(undefined);
  return {
    model,
    gateway,
    receiptSender,
    organizerNotifier,
    service: createDonationService({
      pool: {},
      model,
      gateway,
      keyId: 'rzp_test_public',
      keySecret,
      webhookSecret,
      receiptSender,
      organizerNotifier,
    }),
  };
}

describe('donation service order creation', () => {
  it('creates an INR order and returns it only after its local intent is attached', async () => {
    const { service, model, gateway } = createOrderFixture();

    await expect(service.createOrder(donor)).resolves.toEqual({
      donationId: '18',
      keyId: 'rzp_test_public',
      orderId: 'order_123',
      amount: 12500,
      currency: 'INR',
    });
    expect(model.createIntent).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ amountPaise: 12500, currency: 'INR' }),
    );
    expect(gateway.orders.create).toHaveBeenCalledWith({
      amount: 12500,
      currency: 'INR',
      receipt: 'svmm_testreceipt',
    });
    expect(model.attachOrder).toHaveBeenCalledWith({}, '18', 'order_123');
  });

  it('resets the intent after a definite Razorpay order-creation failure', async () => {
    const { service, model } = createOrderFixture({
      ordersCreate: jest.fn().mockRejectedValue({ statusCode: 401 }),
    });

    await expect(service.createOrder(donor)).rejects.toMatchObject({ statusCode: 401 });
    expect(model.resetOrderCreation).toHaveBeenCalledWith({}, '18');
  });

  it('does not call Razorpay when persisting the donation intent fails', async () => {
    const databaseError = Object.assign(new Error('database unavailable'), { code: 'ECONNRESET' });
    const { service, gateway } = createOrderFixture({ createIntentError: databaseError });

    await expect(service.createOrder(donor)).rejects.toBe(databaseError);
    expect(gateway.orders.create).not.toHaveBeenCalled();
  });

  it('rejects a district that does not belong to an Indian state before creating an order', async () => {
    const { service, model, gateway } = createOrderFixture();
    model.isValidLocation.mockResolvedValue(false);

    await expect(service.createOrder(donor))
      .rejects.toMatchObject({ statusCode: 422 });

    expect(model.createIntent).not.toHaveBeenCalled();
    expect(gateway.orders.create).not.toHaveBeenCalled();
    expect(model.isValidLocation).toHaveBeenCalledWith({}, {
      stateId: donor.stateId,
      districtId: donor.districtId,
      countryId: 1,
    });
  });

  it('does not return an order when attaching it to the intent fails', async () => {
    const { service, model } = createOrderFixture({
      attachOrder: jest.fn().mockRejectedValue(Object.assign(new Error(), { code: 'ECONNRESET' })),
    });

    await expect(service.createOrder(donor)).rejects.toMatchObject({ statusCode: 503 });
    expect(model.attachOrder).toHaveBeenCalled();
  });

  it('reconciles an uncertain order creation by receipt instead of creating a duplicate', async () => {
    const intent = orderIntent({ order_creation_status: 'creating' });
    const ordersAll = jest.fn().mockResolvedValue({
      items: [{
        id: 'order_recovered',
        amount: 12500,
        currency: 'INR',
        receipt: intent.order_receipt,
      }],
    });
    const { service, gateway } = createOrderFixture({
      existingIntent: true,
      intent,
      ordersAll,
    });

    await expect(service.createOrder({ ...donor, idempotencyKey: 'same-request-123456' }))
      .resolves.toMatchObject({ orderId: 'order_recovered' });
    expect(gateway.orders.create).not.toHaveBeenCalled();
    expect(ordersAll).toHaveBeenCalledWith({ receipt: intent.order_receipt, count: 100 });
  });

  it('rejects reusing an idempotency key with different donation details', async () => {
    const { service, gateway } = createOrderFixture({
      existingIntent: true,
      intent: orderIntent(),
    });

    await expect(service.createOrder({
      ...donor,
      amount: 200,
      idempotencyKey: 'same-request-123456',
    })).rejects.toMatchObject({ statusCode: 409 });
    expect(gateway.orders.create).not.toHaveBeenCalled();
  });
});

describe('donation service payment confirmation', () => {
  it('emails the donor and organizer the saved donor details after payment confirmation', async () => {
    const savedDonation = donation({
      donor_name: donor.name,
      email: donor.email,
      date_of_birth: donor.dateOfBirth,
      country_id: 1,
      state_name: 'Maharashtra',
      district_name: 'Nagpur',
      street: donor.street,
      pin_code: donor.pinCode,
    });
    const { service, receiptSender, organizerNotifier } = createPaymentFixture({
      record: savedDonation,
    });

    await service.confirmCapturedPayment({
      orderId: 'order_123',
      paymentId: 'pay_123',
    });

    expect(receiptSender).toHaveBeenCalledWith(expect.objectContaining({
      date_of_birth: donor.dateOfBirth,
      district_name: 'Nagpur',
      street: donor.street,
      pin_code: donor.pinCode,
    }));
    expect(organizerNotifier).toHaveBeenCalledWith(expect.objectContaining({
      email: donor.email,
      payment_status: 'PAID',
      razorpay_payment_id: 'pay_123',
    }));
  });

  it('verifies checkout signature and authoritative captured payment details', async () => {
    const { service, gateway, model } = createPaymentFixture();

    await expect(service.verifyPayment({
      donationId: '18',
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_123',
      razorpay_signature: checkoutSignature('order_123', 'pay_123'),
    })).resolves.toEqual({ donationId: '18', paymentStatus: 'paid' });
    expect(gateway.payments.fetch).toHaveBeenCalledWith('pay_123');
    expect(model.confirmCapturedPayment).toHaveBeenCalledWith(
      {},
      { orderId: 'order_123', paymentId: 'pay_123' },
    );
  });

  it('rejects an invalid checkout signature without fetching payment details', async () => {
    const { service, gateway, model } = createPaymentFixture();

    await expect(service.verifyPayment({
      donationId: '18',
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_123',
      razorpay_signature: '0'.repeat(64),
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(gateway.payments.fetch).not.toHaveBeenCalled();
    expect(model.confirmCapturedPayment).not.toHaveBeenCalled();
  });

  it('rejects an order ID that does not match the donation', async () => {
    const { service, gateway } = createPaymentFixture();

    await expect(service.verifyPayment({
      donationId: '18',
      razorpay_order_id: 'order_other',
      razorpay_payment_id: 'pay_123',
      razorpay_signature: checkoutSignature('order_other', 'pay_123'),
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(gateway.payments.fetch).not.toHaveBeenCalled();
  });

  it.each([
    ['incorrect order', { order_id: 'order_other' }],
    ['incorrect amount', { amount: 12501 }],
    ['incorrect currency', { currency: 'USD' }],
  ])('rejects captured payment with %s', async (_label, paymentChanges) => {
    const { service, model } = createPaymentFixture({
      payment: {
        order_id: 'order_123',
        amount: 12500,
        currency: 'INR',
        status: 'captured',
        ...paymentChanges,
      },
    });

    await expect(service.confirmCapturedPayment({
      orderId: 'order_123',
      paymentId: 'pay_123',
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(model.confirmCapturedPayment).not.toHaveBeenCalled();
  });

  it('rejects a payment that is not captured', async () => {
    const { service, model } = createPaymentFixture({
      payment: {
        order_id: 'order_123',
        amount: 12500,
        currency: 'INR',
        status: 'authorized',
      },
    });

    await expect(service.confirmCapturedPayment({
      orderId: 'order_123',
      paymentId: 'pay_123',
    })).rejects.toMatchObject({ statusCode: 409 });
    expect(model.confirmCapturedPayment).not.toHaveBeenCalled();
  });

  it('accepts an already-paid donation only for the same payment ID', async () => {
    const samePayment = createPaymentFixture({
      record: donation({ payment_status: 'paid', razorpay_payment_id: 'pay_123' }),
      confirmation: { status: 'paid', donationId: '18' },
    });
    const differentPayment = createPaymentFixture({
      record: donation({ payment_status: 'paid', razorpay_payment_id: 'pay_existing' }),
      confirmation: { status: 'conflict' },
    });

    await expect(samePayment.service.confirmCapturedPayment({
      orderId: 'order_123',
      paymentId: 'pay_123',
    })).resolves.toEqual({ donationId: '18', paymentStatus: 'paid' });
    await expect(differentPayment.service.confirmCapturedPayment({
      orderId: 'order_123',
      paymentId: 'pay_123',
    })).rejects.toMatchObject({ statusCode: 409 });
  });
});

describe('donation service webhook processing', () => {
  it('verifies payment.captured using Razorpay payment details and the shared confirmation path', async () => {
    const { service, model, gateway } = createPaymentFixture();
    const webhook = signedWebhook(capturedEvent());

    await expect(service.processWebhook(webhook)).resolves.toMatchObject({
      processed: true,
      donationId: '18',
      paymentStatus: 'paid',
    });
    expect(gateway.payments.fetch).toHaveBeenCalledWith('pay_123');
    expect(model.confirmCapturedPaymentInTransaction).toHaveBeenCalledWith(
      {},
      { orderId: 'order_123', paymentId: 'pay_123' },
    );
  });

  it('rejects an invalid webhook signature before parsing or recording the event', async () => {
    const { service, model, gateway } = createPaymentFixture();
    const webhook = signedWebhook(capturedEvent());

    await expect(service.processWebhook({ ...webhook, signature: '0'.repeat(64) }))
      .rejects.toMatchObject({ statusCode: 400 });
    expect(model.withWebhookEvent).not.toHaveBeenCalled();
    expect(gateway.payments.fetch).not.toHaveBeenCalled();
  });

  it('rejects malformed JSON after verifying its raw-body signature', async () => {
    const { service, model } = createPaymentFixture();
    const rawBody = Buffer.from('{not-json');
    const signature = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    await expect(service.processWebhook({
      rawBody,
      signature,
      eventId: 'evt_bad_json',
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(model.withWebhookEvent).not.toHaveBeenCalled();
  });

  it('records unsupported signed events and safely ignores them', async () => {
    const { service, model, gateway } = createPaymentFixture();
    const webhook = signedWebhook({ event: 'payment.authorized', payload: {} });

    await expect(service.processWebhook(webhook)).resolves.toEqual({
      processed: true,
      duplicate: false,
      ignored: true,
    });
    expect(model.withWebhookEvent).toHaveBeenCalled();
    expect(gateway.payments.fetch).not.toHaveBeenCalled();
  });

  it('acknowledges duplicate event delivery without confirming the payment again', async () => {
    const { service, model, gateway } = createPaymentFixture();
    model.withWebhookEvent.mockResolvedValue({ duplicate: true, result: null });

    await expect(service.processWebhook(signedWebhook(capturedEvent())))
      .resolves.toEqual({ processed: false, duplicate: true });
    expect(gateway.payments.fetch).not.toHaveBeenCalled();
  });

  it('allows webhook retry after a transient database failure', async () => {
    const { service, model } = createPaymentFixture();
    model.withWebhookEvent
      .mockRejectedValueOnce(Object.assign(new Error('temporary database failure'), {
        code: 'ECONNRESET',
      }))
      .mockImplementationOnce(async (_pool, _event, work) => ({
        duplicate: false,
        result: await work({}),
      }));
    const webhook = signedWebhook(capturedEvent());

    await expect(service.processWebhook(webhook)).rejects.toMatchObject({ code: 'ECONNRESET' });
    await expect(service.processWebhook(webhook)).resolves.toMatchObject({
      processed: true,
      paymentStatus: 'paid',
    });
  });

  it('safely confirms concurrent frontend verification and webhook delivery', async () => {
    let status = 'pending';
    let paidWith = null;
    let queue = Promise.resolve();
    const model = {
      findById: jest.fn().mockResolvedValue(donation()),
      findByIdWithLocation: jest.fn().mockResolvedValue(donation()),
      findByOrderId: jest.fn().mockResolvedValue(donation()),
      confirmCapturedPayment: jest.fn(async (_pool, { paymentId }) => {
        const previous = queue;
        let release;
        queue = new Promise((resolve) => { release = resolve; });
        await previous;
        try {
          if (status === 'paid' && paidWith !== paymentId) return { status: 'conflict' };
          status = 'paid';
          paidWith = paymentId;
          return { status: 'paid', donationId: '18' };
        } finally {
          release();
        }
      }),
      confirmCapturedPaymentInTransaction: jest.fn(async (_connection, fields) => (
        model.confirmCapturedPayment({}, fields)
      )),
      withWebhookEvent: jest.fn(async (_pool, _event, work) => ({
        duplicate: false,
        result: await work({}),
      })),
    };
    const gateway = {
      orders: {},
      payments: {
        fetch: jest.fn().mockResolvedValue({
          order_id: 'order_123',
          amount: 12500,
          currency: 'INR',
          status: 'captured',
        }),
      },
    };
    const service = createDonationService({
      pool: {},
      model,
      gateway,
      keyId: 'rzp_test_public',
      keySecret,
      webhookSecret,
      receiptSender: jest.fn().mockResolvedValue(undefined),
      organizerNotifier: jest.fn().mockResolvedValue(undefined),
    });

    const checkout = service.verifyPayment({
      donationId: '18',
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_123',
      razorpay_signature: checkoutSignature('order_123', 'pay_123'),
    });
    const webhook = service.processWebhook(signedWebhook(capturedEvent()));
    await expect(Promise.all([checkout, webhook])).resolves.toEqual([
      { donationId: '18', paymentStatus: 'paid' },
      expect.objectContaining({ paymentStatus: 'paid' }),
    ]);
    expect(status).toBe('paid');
    expect(paidWith).toBe('pay_123');
  });
});
