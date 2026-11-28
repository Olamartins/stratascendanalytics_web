import nodemailer from 'nodemailer';
import { env } from '../config/env';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter;
  if (!env.SMTP_HOST) return null; // SMTP not configured — mails are logged instead
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
  });
  return transporter;
}

export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  const t = getTransporter();
  if (!t) {
    console.log(`[mail:disabled] to=${to} subject=${subject}`);
    return;
  }
  await t.sendMail({ from: env.SMTP_FROM, to, subject, html });
}

export function orderReceiptHtml(order: {
  ref: string;
  user_email: string;
  items: { title: string; qty: number; total_cents: number }[];
  amount_cents: number;
  currency: string;
}): string {
  const rows = order.items
    .map(
      (i) => `<tr><td>${i.title}</td><td>${i.qty}</td><td>${(i.total_cents / 100).toLocaleString()} ${order.currency}</td></tr>`,
    )
    .join('');
  return `<h2>Payment received — thank you!</h2>
    <p>Order reference: <strong>${order.ref}</strong></p>
    <table border="1" cellpadding="6" cellspacing="0">${rows}</table>
    <p>Total: <strong>${(order.amount_cents / 100).toLocaleString()} ${order.currency}</strong></p>
    <p>Your downloads/enrollment details are available on the site using this reference and your email.</p>`;
}

export async function sendOrderReceipt(order: Parameters<typeof orderReceiptHtml>[0]) {
  await sendMail(order.user_email, `Receipt for order ${order.ref} — Stratascend Analytics`, orderReceiptHtml(order));
}

export async function sendEnrollmentConfirmation(email: string, trainingTitle: string, ref: string) {
  await sendMail(
    email,
    `Enrollment confirmed: ${trainingTitle}`,
    `<p>You are enrolled in <strong>${trainingTitle}</strong>.</p><p>Order reference: <strong>${ref}</strong>. Schedules and materials are on the training page.</p>`,
  );
}

export async function sendContactMessage(data: { name: string; email: string; subject: string; message: string }) {
  await sendMail(
    env.CONTACT_EMAIL,
    `Contact form: ${data.subject}`,
    `<p><strong>${data.name}</strong> (${data.email}) wrote:</p><p>${data.message.replace(/</g, '&lt;')}</p>`,
  );
}
