import { describe, expect, it, jest } from '@jest/globals';

const sendMail = jest.fn();
jest.unstable_mockModule('../src/config/mailer.js', () => ({ sendMail }));

const {
  sendDonationOrganizerNotification,
  sendDonationReceipt,
} = await import('../src/services/donationMail.service.js');

describe('donation receipt delivery', () => {
  it('sends the receipt to the email submitted by the donor', async () => {
    await sendDonationReceipt({
      id: '42',
      email: 'donor@example.com',
      donor_email: 'admin@example.com',
      donor_name: 'Jamie Lee',
      amount: 125,
      currency: 'INR',
      created_at: '2026-12-15T06:00:00.000Z',
    });

    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'donor@example.com',
      subject: 'Donation Receipt - DON-42',
      attachments: [expect.objectContaining({ cid: 'svmm-logo' })],
    }));
  });

  it('sends the complete donation notification to the configured organizer', async () => {
    process.env.DONATION_ORGANIZER_EMAIL = 'organizer@example.com';
    await sendDonationOrganizerNotification({
      id: '42',
      email: 'donor@example.com',
      donor_name: 'Jamie Lee',
    });

    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'organizer@example.com',
      subject: 'New online donation received - DON-42',
    }));
    delete process.env.DONATION_ORGANIZER_EMAIL;
  });
});
