import { describe, expect, it, jest } from '@jest/globals';
import { createDonationModel } from '../src/models/donation.model.js';

function createWebhookDatabase() {
  const events = new Map();
  const connection = {
    snapshot: null,
    beginTransaction: jest.fn(async function beginTransaction() {
      this.snapshot = new Map([...events].map(([id, event]) => [id, { ...event }]));
    }),
    commit: jest.fn(async () => {}),
    rollback: jest.fn(async function rollback() {
      events.clear();
      for (const [id, event] of this.snapshot) events.set(id, event);
    }),
    release: jest.fn(),
    execute: jest.fn(async (sql, values) => {
      if (sql.includes('INSERT INTO razorpay_webhook_events')) {
        const [eventId, eventType] = values;
        if (events.has(eventId)) {
          throw Object.assign(new Error('duplicate event'), { code: 'ER_DUP_ENTRY' });
        }
        events.set(eventId, { eventType, processingStatus: 'processing' });
        return [{ affectedRows: 1 }];
      }
      if (sql.includes('SELECT processing_status FROM razorpay_webhook_events')) {
        const event = events.get(values[0]);
        return [event ? [{ processing_status: event.processingStatus }] : []];
      }
      if (sql.includes('SET event_type = ?')) {
        const event = events.get(values[1]);
        event.eventType = values[0];
        event.processingStatus = 'processing';
        return [{ affectedRows: 1 }];
      }
      if (sql.includes("SET processing_status = 'processed'")) {
        events.get(values[0]).processingStatus = 'processed';
        return [{ affectedRows: 1 }];
      }
      throw new Error(`Unexpected SQL in webhook model test: ${sql}`);
    }),
  };
  return {
    events,
    connection,
    pool: { getConnection: jest.fn().mockResolvedValue(connection) },
  };
}

function createPaymentDatabase() {
  const donation = {
    id: '18',
    payment_status: 'pending',
    razorpay_payment_id: null,
  };
  const connection = {
    beginTransaction: jest.fn(async () => {}),
    commit: jest.fn(async () => {}),
    rollback: jest.fn(async () => {}),
    release: jest.fn(),
    execute: jest.fn(async (sql, values) => {
      if (sql.includes('WHERE razorpay_order_id = ?')) {
        return [[{ ...donation }]];
      }
      if (sql.includes("SET payment_status = 'paid'")) {
        if (donation.payment_status !== 'pending' || donation.razorpay_payment_id !== null) {
          return [{ affectedRows: 0 }];
        }
        donation.payment_status = 'paid';
        donation.razorpay_payment_id = values[0];
        return [{ affectedRows: 1 }];
      }
      if (sql.includes('WHERE id = ?')) {
        return [[{ ...donation }]];
      }
      throw new Error(`Unexpected SQL in payment model test: ${sql}`);
    }),
  };
  return {
    donation,
    connection,
    pool: { getConnection: jest.fn().mockResolvedValue(connection) },
  };
}

describe('donation model transaction behavior', () => {
  it('stores the India country ID and donor address with the pending intent', async () => {
    const database = {
      execute: jest.fn().mockResolvedValue([{ insertId: 29 }]),
    };
    const model = createDonationModel();
    const intent = {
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
      amountPaise: 12500,
      currency: 'INR',
      receipt: 'svmm_test',
      idempotencyKeyHash: null,
    };

    await model.createIntent(database, intent);

    expect(database.execute).toHaveBeenCalledWith(
      expect.stringContaining('date_of_birth, country_id, state_id'),
      [
        'Jamie Lee',
        'jamie@example.com',
        '9876543210',
        'ABCDE1234F',
        '1990-04-12',
        1,
        '1',
        '2',
        '12 Park Street',
        '440001',
        'Patient care',
        12500,
        'INR',
        'svmm_test',
        null,
      ],
    );
  });

  it('restricts state and district lookups to India and verifies their relationship', async () => {
    const database = {
      execute: jest.fn()
        .mockResolvedValueOnce([[{ id: 1, name: 'Maharashtra' }]])
        .mockResolvedValueOnce([[{ id: 2, name: 'Nagpur' }]])
        .mockResolvedValueOnce([[{ id: 2 }]]),
    };
    const model = createDonationModel();

    await expect(model.listStates(database)).resolves.toEqual([
      { id: 1, name: 'Maharashtra' },
    ]);
    await expect(model.listDistricts(database, '1')).resolves.toEqual([
      { id: 2, name: 'Nagpur' },
    ]);
    await expect(model.isValidLocation(database, {
      stateId: '1',
      districtId: '2',
    })).resolves.toBe(true);
    expect(database.execute).toHaveBeenNthCalledWith(1, expect.stringContaining('country_id = ?'), [1]);
    expect(database.execute).toHaveBeenNthCalledWith(2, expect.stringContaining('s.country_id = ?'), ['1', 1]);
    expect(database.execute).toHaveBeenNthCalledWith(3, expect.stringContaining('s.country_id = ?'), ['1', '2', 1]);
  });

  it('loads donation details without relying on an unconfigured foundations table', async () => {
    const donation = { id: '18', email: 'donor@example.com' };
    const database = {
      execute: jest.fn().mockResolvedValue([[donation]]),
    };
    const model = createDonationModel();

    await expect(model.findById(database, '18')).resolves.toEqual(donation);
    expect(database.execute).toHaveBeenCalledWith(
      'SELECT * FROM donations WHERE id = ? LIMIT 1',
      ['18'],
    );
  });

  it('commits an event only after its work completes and skips processed duplicates', async () => {
    const { pool, events, connection } = createWebhookDatabase();
    const model = createDonationModel();
    const work = jest.fn().mockResolvedValue({ paymentStatus: 'paid' });

    await expect(model.withWebhookEvent(
      pool,
      { eventId: 'evt_1', eventType: 'payment.captured' },
      work,
    )).resolves.toEqual({
      duplicate: false,
      result: { paymentStatus: 'paid' },
    });
    expect(events.get('evt_1').processingStatus).toBe('processed');

    await expect(model.withWebhookEvent(
      pool,
      { eventId: 'evt_1', eventType: 'payment.captured' },
      work,
    )).resolves.toEqual({ duplicate: true, result: null });
    expect(work).toHaveBeenCalledTimes(1);
    expect(connection.commit).toHaveBeenCalledTimes(2);
  });

  it('rolls back failed event processing so a later delivery can retry', async () => {
    const { pool, events, connection } = createWebhookDatabase();
    const model = createDonationModel();

    await expect(model.withWebhookEvent(
      pool,
      { eventId: 'evt_retry', eventType: 'payment.captured' },
      async () => { throw new Error('temporary payment lookup failure'); },
    )).rejects.toThrow('temporary payment lookup failure');
    expect(events.has('evt_retry')).toBe(false);
    expect(connection.rollback).toHaveBeenCalledTimes(1);

    await expect(model.withWebhookEvent(
      pool,
      { eventId: 'evt_retry', eventType: 'payment.captured' },
      async () => 'processed',
    )).resolves.toEqual({ duplicate: false, result: 'processed' });
    expect(events.get('evt_retry').processingStatus).toBe('processed');
  });

  it('uses a row-locked pending-only update so concurrent payments cannot overwrite each other', async () => {
    const { pool, donation, connection } = createPaymentDatabase();
    const model = createDonationModel();

    const outcomes = await Promise.all([
      model.confirmCapturedPayment(pool, { orderId: 'order_123', paymentId: 'pay_a' }),
      model.confirmCapturedPayment(pool, { orderId: 'order_123', paymentId: 'pay_b' }),
    ]);

    expect(outcomes.map((outcome) => outcome.status).sort()).toEqual(['conflict', 'paid']);
    expect(donation.payment_status).toBe('paid');
    expect(['pay_a', 'pay_b']).toContain(donation.razorpay_payment_id);
    expect(connection.execute).toHaveBeenCalledWith(
      expect.stringContaining('LIMIT 1 FOR UPDATE'),
      ['order_123'],
    );
    expect(connection.execute).toHaveBeenCalledWith(
      expect.stringContaining("payment_status = 'pending'"),
      expect.any(Array),
    );
  });
});
