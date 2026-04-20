import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class SubscriberService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async register(email: string) {
    try {
      // 1. Check if subscriber already exists
      const existing = await this.prisma.subscriber.findUnique({
        where: { email },
      });

      if (existing) {
        throw new ConflictException('Email already registered');
      }

      // 2. Save to database
      const subscriber = await this.prisma.subscriber.create({
        data: { email },
      });

      // 3. Send welcome email via Resend
      const mailResult = await this.mailService.sendWelcomeEmail(email);

      if (!mailResult.success) {
        console.warn(
          'Mail sending failed but user was registered:',
          mailResult.error,
        );
      }

      return {
        message: 'Successfully registered',
        subscriberId: subscriber.id,
      };
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      console.error('Registration Error:', error);
      throw new InternalServerErrorException('Failed to register subscriber');
    }
  }
}
