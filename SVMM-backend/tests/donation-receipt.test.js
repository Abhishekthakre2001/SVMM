import { describe, expect, it } from '@jest/globals';
import { donationReceiptTemplate } from '../src/templates/donationReceipt.js';
import { donationNotificationTemplate } from '../src/templates/donationNotification.js';

describe('donation receipt template', () => {
  it('uses donation model fields, embeds the organization logo, and escapes donor input', () => {
    const html = donationReceiptTemplate({
      id: 42,
      donor_name: '<img src=x onerror=alert(1)>',
      email: 'donor@example.com',
      purpose: 'Patient & family care',
      amount_paise: 12500,
      currency: 'INR',
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_456',
      payment_status: 'PAID',
      created_at: '2026-12-15T06:00:00.000Z',
    });

    expect(html).toContain('src="cid:svmm-logo"');
    expect(html).toContain('SWAMI VIVEKANAND MEDICAL MISSION HOSPITAL MULTISPECIALITY, SURGICAL, CRITICAL CARE.');
    expect(html).toContain('background-color:#f47b20');
    expect(html).toContain('background-color:#1749b5');
    expect(html).toContain('₹125.00');
    expect(html).toContain('donor@example.com');
    expect(html).toContain('Patient &amp; family care');
    expect(html).toContain('15 December 2026');
    expect(html).not.toContain('11:30');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
  });
});

describe('donation organizer notification template', () => {
  it('includes all donor address fields and safely escapes submitted values', () => {
    const html = donationNotificationTemplate({
      id: 42,
      donor_name: 'Jamie Lee',
      email: 'donor@example.com',
      mobile: '9876543210',
      pan: 'ABCDE1234F',
      date_of_birth: '1990-04-12',
      country_id: 1,
      state_name: 'Maharashtra',
      district_name: 'Nagpur',
      street: '<script>unsafe</script>',
      pin_code: '440001',
      purpose: 'Patient & family care',
      amount: 125,
      currency: 'INR',
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_456',
      payment_status: 'PAID',
      created_at: '2026-12-15T06:00:00.000Z',
    });

    expect(html).toContain('Date of birth');
    expect(html).toContain('12 April 1990');
    expect(html).toContain('15 December 2026');
    expect(html).not.toContain('11:30');
    expect(html).toContain('Maharashtra');
    expect(html).toContain('Nagpur');
    expect(html).toContain('440001');
    expect(html).toContain('&lt;script&gt;unsafe&lt;/script&gt;');
    expect(html).not.toContain('<script>unsafe</script>');
  });
});
