
import nodemailer from 'nodemailer';

export const mailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendMail(options) {
  return mailTransporter.sendMail({
    from: process.env.MAIL_FROM,
    ...options,
  });
}
