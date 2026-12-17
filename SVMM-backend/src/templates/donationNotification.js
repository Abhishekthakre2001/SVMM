import { formatDisplayDate } from '../utils/date.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function donationNotificationTemplate(donation) {
  const amount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: donation.currency || 'INR',
  }).format(Number(donation.amount ?? 0));
  const transactionDate = formatDisplayDate(donation.created_at);
  const details = [
    ['Receipt number', `DON-${donation.id}`],
    ['Donor name', donation.donor_name],
    ['Email address', donation.email],
    ['Mobile number', donation.mobile],
    ['PAN', donation.pan],
    ['Date of birth', formatDisplayDate(donation.date_of_birth)],
    ['Country', Number(donation.country_id) === 1 ? 'India' : donation.country_id],
    ['State', donation.state_name || donation.state_id],
    ['District', donation.district_name || donation.district_id],
    ['Street', donation.street],
    ['PIN code', donation.pin_code],
    ['Purpose', donation.purpose],
    ['Donation amount', amount],
    ['Order ID', donation.razorpay_order_id],
    ['Payment ID', donation.razorpay_payment_id],
    ['Payment status', donation.payment_status],
    ['Transaction date', transactionDate],
  ];

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Donation Received</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#fffcf9;font-family:Arial,Helvetica,sans-serif;color:#292929;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#ffffff;border:1px solid #eae3dd;border-radius:16px;overflow:hidden;">
      <tr><td style="height:8px;background-color:#f47b20;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr>
        <td style="padding:30px 32px 24px;text-align:center;">
          <img src="cid:svmm-logo" width="88" height="88" alt="SVMM logo" style="display:block;width:88px;height:88px;margin:0 auto 16px;border:0;border-radius:50%;object-fit:contain;" />
          <p style="margin:0;color:#1749b5;font-size:12px;font-weight:bold;letter-spacing:1px;line-height:1.6;text-transform:uppercase;">Swami Vivekanand Medical Mission</p>
          <h1 style="margin:12px 0 8px;color:#102f78;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;">New donation received</h1>
          <p style="margin:0;color:#6b7280;font-size:15px;line-height:1.6;">Donor and payment details are listed below.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:0 32px 30px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
            ${details.map(([label, value], index) => `
            <tr style="background-color:${index % 2 === 0 ? '#fffcf9' : '#ffffff'};">
              <td style="width:38%;padding:11px 12px;border-bottom:1px solid #eae3dd;color:#6b7280;">${escapeHtml(label)}</td>
              <td style="padding:11px 12px;border-bottom:1px solid #eae3dd;color:#292929;font-weight:600;word-break:break-word;">${escapeHtml(value || '-')}</td>
            </tr>`).join('')}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background-color:#1749b5;color:#ffffff;font-size:12px;text-align:center;">Swami Vivekanand Medical Mission</td>
      </tr>
    </table>
  </body>
</html>`;
}
