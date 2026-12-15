import { Inject, Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';

export interface Mail {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

/** Sends plain-text email through Resend (HTTP) or SMTP, whichever is configured. */
@Injectable()
export class MailService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  get configured(): boolean {
    return Boolean(this.env.RESEND_API_KEY || this.env.SMTP_HOST);
  }

  async send(mail: Mail): Promise<void> {
    if (this.env.RESEND_API_KEY) return this.sendWithResend(mail);
    if (!this.env.SMTP_HOST) throw new Error('Email is not configured');
    await nodemailer
      .createTransport({
        host: this.env.SMTP_HOST,
        port: this.env.SMTP_PORT,
        secure: this.env.SMTP_PORT === 465,
        requireTLS: this.env.NODE_ENV === 'production',
        auth: this.env.SMTP_USER ? { user: this.env.SMTP_USER, pass: this.env.SMTP_PASSWORD } : undefined,
        connectionTimeout: 15_000,
      })
      .sendMail({ from: this.env.MAIL_FROM, ...mail });
  }

  private async sendWithResend(mail: Mail): Promise<void> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: this.env.MAIL_FROM,
        to: [mail.to],
        reply_to: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Resend returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
}
