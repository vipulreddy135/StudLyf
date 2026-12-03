import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { db } from '../db.js';

export function getEmailProviderConfig() {
  if (process.env.RESEND_API_KEY) {
    return { configured: true, provider: 'resend' };
  }
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return { configured: true, provider: 'smtp' };
  }
  return {
    configured: false,
    provider: null,
    requiredEnv: ['RESEND_API_KEY (or SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS)'],
  };
}

export async function sendTransactionalEmail({ to, subject, text, html, attachments = [] }) {
  const cfg = getEmailProviderConfig();
  if (!cfg.configured) {
    return {
      sent: false,
      status: 'not_configured',
      provider: null,
      error:
        'Email provider not configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in environment variables.',
    };
  }

  try {
    if (cfg.provider === 'resend') {
      const payload = {
        from: process.env.RESEND_FROM || 'STUDYLF <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
        html: html || `<p>${text.replace(/\n/g, '<br/>')}</p>`,
      };
      if (attachments.length > 0) {
        payload.attachments = attachments.map((att) => ({
          filename: att.filename,
          content: Buffer.isBuffer(att.content)
            ? att.content.toString('base64')
            : Buffer.from(att.content).toString('base64'),
        }));
      }
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          sent: false,
          status: 'failed',
          provider: 'resend',
          error: data.message || `Resend API error (${res.status})`,
        };
      }
      return {
        sent: true,
        status: 'sent',
        provider: 'resend',
        messageId: data.id || null,
      };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html: html || `<p>${text.replace(/\n/g, '<br/>')}</p>`,
      attachments,
    });

    return {
      sent: true,
      status: 'sent',
      provider: 'smtp',
      messageId: info.messageId || null,
    };
  } catch (err) {
    return {
      sent: false,
      status: 'failed',
      provider: cfg.provider,
      error: err instanceof Error ? err.message : 'Email delivery failed',
    };
  }
}

export async function createNotificationAndEmail({
  userId,
  recipientEmail,
  type,
  title,
  body,
  attachments = [],
}) {
  const emailResult = recipientEmail
    ? await sendTransactionalEmail({
        to: recipientEmail,
        subject: `[STUDYLF] ${title}`,
        text: body,
        attachments,
      })
    : { sent: false, status: 'not_configured', error: 'No recipient email available' };

  const id = `ntf-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body, email_status, email_detail, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    id,
    userId,
    type,
    title,
    body,
    emailResult.status,
    emailResult.messageId || emailResult.error || null,
    now
  );

  return { notificationId: id, emailResult };
}
