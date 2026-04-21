import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SubscriberService {
  constructor(private prisma: PrismaService) {}

  async register(
    email: string,
  ): Promise<{ message: string; subscriberId: string }> {
    // Rely on database unique constraint (P2002) which is handled by AllExceptionsFilter
    const normalizedEmail = email.toLowerCase().trim();
    const subscriber = await this.prisma.subscriber.create({
      data: { email: normalizedEmail },
    });

    return {
      message: 'Successfully registered',
      subscriberId: subscriber.id,
    };
  }
}
