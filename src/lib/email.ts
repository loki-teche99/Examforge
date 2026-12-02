import nodemailer from 'nodemailer';
import { getBaseUrl } from './utils';
import { logger } from './logger';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;
  private isDevelopment = process.env.NODE_ENV !== 'production';

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '1025', 10),
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    const from = process.env.EMAIL_FROM || 'ExamForge <noreply@examforge.local>';
    
    if (this.isDevelopment && !process.env.SMTP_HOST) {
      logger.info('Simulated Email Output:', { from, ...options });
      return;
    }

    try {
      await this.transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });
      logger.info(`Email sent to ${options.to}`);
    } catch (error) {
      logger.error('Failed to send email:', error);
      // In dev don't throw
      if (!this.isDevelopment) {
        throw new Error('Failed to send email');
      }
    }
  }

  async sendVerificationEmail(email: string, token: string, displayName: string): Promise<void> {
    const url = `${getBaseUrl()}/reset-password?token=${token}`;
    const html = `
      <h1>Welcome to ExamForge, ${displayName}!</h1>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${url}">Verify Email</a>
      <p>If you did not request this, please ignore this email.</p>
    `;
    await this.sendEmail({
      to: email,
      subject: 'Verify your ExamForge account',
      html,
    });
  }

  async sendPasswordResetEmail(email: string, token: string, displayName: string): Promise<void> {
    const url = `${getBaseUrl()}/reset-password?token=${token}`;
    const html = `
      <h1>Password Reset Request</h1>
      <p>Hi ${displayName},</p>
      <p>You requested to reset your password. Click the link below to set a new password:</p>
      <a href="${url}">Reset Password</a>
      <p>If you did not request this, please ignore this email.</p>
    `;
    await this.sendEmail({
      to: email,
      subject: 'Reset your ExamForge password',
      html,
    });
  }

  async sendWelcomeEmail(email: string, displayName: string): Promise<void> {
    const html = `
      <h1>Welcome to ExamForge!</h1>
      <p>Hi ${displayName},</p>
      <p>Thank you for joining ExamForge. We're excited to help you practice, improve, and rank up!</p>
      <p>Get started by taking your first practice test.</p>
    `;
    await this.sendEmail({
      to: email,
      subject: 'Welcome to ExamForge!',
      html,
    });
  }
}

export const emailService = new EmailService();

export async function sendPasswordResetEmail(email: string, token: string, displayName: string) {
  return emailService.sendPasswordResetEmail(email, token, displayName);
}

export async function sendVerificationEmail(email: string, token: string, displayName: string) {
  return emailService.sendVerificationEmail(email, token, displayName);
}

export async function sendWelcomeEmail(email: string, displayName: string) {
  return emailService.sendWelcomeEmail(email, displayName);
}
