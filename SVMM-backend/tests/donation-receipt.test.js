import { describe, expect, it } from '@jest/globals';
import { donationReceiptTemplate } from '../src/templates/donationReceipt.js';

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
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
  });
});
