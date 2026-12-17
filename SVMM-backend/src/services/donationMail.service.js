
import { fileURLToPath } from 'node:url';
import { sendMail } from '../config/mailer.js';
import { donationReceiptTemplate } from '../templates/donationReceipt.js';
import { donationNotificationTemplate } from '../templates/donationNotification.js';

const organizationLogoPath = fileURLToPath(
  new URL('../assets/SVMMlogo.jpg', import.meta.url),
);

export async function sendDonationReceipt(donation) {
  const recipient = donation?.email || donation?.donor_email;
  if (!recipient) throw new Error('Donor email is missing');

  return sendMail({
    to: recipient,
    subject: `Donation Receipt - DON-${donation.id}`,
    html: donationReceiptTemplate(donation),
    attachments: [{
      filename: 'svmm-logo.jpg',
      path: organizationLogoPath,
      cid: 'svmm-logo',
    }],
  });
}

export async function sendDonationOrganizerNotification(donation) {
  const recipient = process.env.DONATION_ORGANIZER_EMAIL?.trim()
    || process.env.MAIL_FROM?.trim();
  if (!recipient) throw new Error('Donation organizer email is not configured');

  return sendMail({
    to: recipient,
    subject: `New online donation received - DON-${donation.id}`,
    html: donationNotificationTemplate(donation),
    attachments: [{
      filename: 'svmm-logo.jpg',
      path: organizationLogoPath,
      cid: 'svmm-logo',
    }],
  });
}
