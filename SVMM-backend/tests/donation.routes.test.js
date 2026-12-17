import { describe, expect, it, jest } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('donation routes', () => {
  it('validates public order submissions before creating an order', async () => {
    const donations = {
      createOrder: jest.fn().mockResolvedValue({
        donationId: '18',
        keyId: 'rzp_test_public',
        orderId: 'order_123',
        amount: 12500,
        currency: 'INR',
      }),
    };
    const app = createApp({ donations });

    const invalid = await request(app)
      .post('/api/v1/donations/orders')
      .send({ name: 'Jamie Lee', amount: 0 });
    expect(invalid.status).toBe(422);
    expect(donations.createOrder).not.toHaveBeenCalled();

    const created = await request(app)
      .post('/api/v1/donations/orders')
      .send({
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
      });
    expect(created.status).toBe(201);
    expect(donations.createOrder).toHaveBeenCalledWith(expect.objectContaining({
      amount: 125,
      pan: 'ABCDE1234F',
    }));
  });

  it('serves India state and state-scoped district choices publicly', async () => {
    const donations = {
      listStates: jest.fn().mockResolvedValue([{ id: 1, name: 'Maharashtra' }]),
      listDistricts: jest.fn().mockResolvedValue([{ id: 2, name: 'Nagpur' }]),
    };
    const app = createApp({ donations });

    await expect(request(app).get('/api/v1/donations/locations/states'))
      .resolves.toMatchObject({ status: 200 });
    const districts = await request(app)
      .get('/api/v1/donations/locations/districts?stateId=1');

    expect(districts.status).toBe(200);
    expect(donations.listStates).toHaveBeenCalled();
    expect(donations.listDistricts).toHaveBeenCalledWith('1');
  });

  it('requires authentication before listing donor records', async () => {
    const app = createApp({
      donations: { list: jest.fn() },
    });

    const response = await request(app).get('/api/v1/donations');

    expect(response.status).toBe(401);
  });

  it('returns 400 for missing payment verification fields', async () => {
    const donations = { verifyPayment: jest.fn() };
    const app = createApp({ donations });

    const response = await request(app)
      .post('/api/v1/donations/verify')
      .send({});

    expect(response.status).toBe(400);
    expect(donations.verifyPayment).not.toHaveBeenCalled();
  });

  it('passes the raw webhook body to the public webhook handler before JSON parsing', async () => {
    const donations = {
      processWebhook: jest.fn().mockResolvedValue({ processed: true }),
    };
    const app = createApp({ donations });
    const rawBody = Buffer.from('{"event":"payment.captured"}');

    const response = await request(app)
      .post('/api/v1/donations/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'a'.repeat(64))
      .set('x-razorpay-event-id', 'evt_123')
      .send(rawBody);

    expect(response.status).toBe(200);
    expect(donations.processWebhook).toHaveBeenCalledWith(expect.objectContaining({
      rawBody: expect.any(Buffer),
      signature: 'a'.repeat(64),
      eventId: 'evt_123',
    }));
  });
});
