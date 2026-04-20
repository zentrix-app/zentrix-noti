import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor(private configService: ConfigService) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
  }

  async sendWelcomeEmail(to: string) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: 'Zentrix <onboarding@resend.dev>', // Update this after verifying domain
        to: [to],
        subject: 'Welcome to Zentrix!',
        html: `
          <h1>Welcome to Zentrix!</h1>
          <p>Thank you for subscribing to our updates. We'll keep you posted on our launch and exclusive offers.</p>
          <p>Best regards,<br/>The Zentrix Team</p>
        `,
      });

      if (error) {
        console.error('Resend Error:', error);
        return { success: false, error };
      }

      return { success: true, data };
    } catch (err) {
      console.error('Mail Service Error:', err);
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}
