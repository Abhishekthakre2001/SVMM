function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function donationReceiptTemplate(donation) {
  const {
    id,
    donor_name,
    currency,
    razorpay_order_id,
    razorpay_payment_id,
    payment_status,
    created_at,
  } = donation;
  const donorEmail = donation.donor_email || donation.email;
  const purpose = donation.donation_purpose ?? donation.purpose ?? 'General Donation';
  const amount = donation.amount
    ?? (donation.amount_paise == null ? 0 : Number(donation.amount_paise) / 100);
  const organizationName = 'SWAMI VIVEKANAND MEDICAL MISSION HOSPITAL MULTISPECIALITY, SURGICAL, CRITICAL CARE.';

  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency || 'INR',
  }).format(Number(amount));
  const transactionDate = new Date(created_at).toLocaleString('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });
  const details = [
    ['Receipt number', `DON-${id}`],
    ['Donor name', donor_name],
    ['Email address', donorEmail],
    ['Purpose', purpose],
    ['Order ID', razorpay_order_id],
    ['Payment ID', razorpay_payment_id],
    ['Payment status', payment_status],
    ['Transaction date', transactionDate],
  ];

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Donation Receipt</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#fffcf9;font-family:Arial,Helvetica,sans-serif;color:#292929;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#ffffff;border:1px solid #eae3dd;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="height:8px;background-color:#f47b20;font-size:0;line-height:0;">&nbsp;</td>
      </tr>
      <tr>
        <td style="padding:30px 32px 24px;text-align:center;">
          <img src="cid:svmm-logo" width="88" height="88" alt="${escapeHtml(organizationName)} logo" style="display:block;width:88px;height:88px;margin:0 auto 16px;border:0;border-radius:50%;object-fit:contain;" />
          <p style="margin:0;color:#1749b5;font-size:12px;font-weight:bold;letter-spacing:1px;line-height:1.6;text-transform:uppercase;">${escapeHtml(organizationName)}</p>
          <h1 style="margin:12px 0 8px;color:#102f78;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;">Thank you for giving</h1>
          <p style="margin:0;color:#6b7280;font-size:15px;line-height:1.6;">Your generosity helps us continue our work in the community.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:0 32px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fff0e3;border:1px solid #f47b20;border-radius:12px;">
            <tr>
              <td style="padding:18px 20px;text-align:center;">
                <p style="margin:0 0 6px;color:#d95b12;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Donation received</p>
                <p style="margin:0;color:#102f78;font-size:30px;font-weight:bold;">${escapeHtml(formattedAmount)}</p>
                <p style="margin:7px 0 0;color:#6b7280;font-size:13px;">Receipt DON-${escapeHtml(id)}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:26px 32px 30px;">
          <h2 style="margin:0 0 12px;color:#1749b5;font-family:Georgia,'Times New Roman',serif;font-size:19px;">Transaction details</h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
            ${details.map(([label, value], index) => `
            <tr style="background-color:${index % 2 === 0 ? '#fffcf9' : '#ffffff'};">
              <td style="width:38%;padding:11px 12px;border-bottom:1px solid #eae3dd;color:#6b7280;">${escapeHtml(label)}</td>
              <td style="padding:11px 12px;border-bottom:1px solid #eae3dd;color:#292929;font-weight:600;word-break:break-word;">${escapeHtml(value || '—')}</td>
            </tr>`).join('')}
          </table>
          <p style="margin:22px 0 0;color:#6b7280;font-size:13px;line-height:1.6;text-align:center;">Please keep this email for your records. Thank you for supporting ${escapeHtml(organizationName)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background-color:#1749b5;color:#ffffff;font-size:12px;text-align:center;">
          ${escapeHtml(organizationName)}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
