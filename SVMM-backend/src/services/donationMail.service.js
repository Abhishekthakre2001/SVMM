
import { fileURLToPath } from 'node:url';
import { sendMail } from '../config/mailer.js';
import { donationReceiptTemplate } from '../templates/donationReceipt.js';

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
