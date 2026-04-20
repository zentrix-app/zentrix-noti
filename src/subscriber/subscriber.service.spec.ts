import { Test, TestingModule } from '@nestjs/testing';
import { SubscriberService } from './subscriber.service';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';
import { ConflictException } from '@nestjs/common';

describe('SubscriberService', () => {
  let service: SubscriberService;

  const mockPrismaService = {
    subscriber: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const mockMailService = {
    sendWelcomeEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriberService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    service = module.get<SubscriberService>(SubscriberService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new subscriber successfully', async () => {
      const email = 'test@example.com';
      const mockSubscriber = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email,
        createdAt: new Date(),
      };
      mockPrismaService.subscriber.findUnique.mockResolvedValue(null);
      mockPrismaService.subscriber.create.mockResolvedValue(mockSubscriber);
      mockMailService.sendWelcomeEmail.mockResolvedValue({
        success: true,
        data: { id: 'email_123' },
      });

      const result = await service.register(email);

      expect(result).toEqual({
        message: 'Successfully registered',
        subscriberId: mockSubscriber.id,
      });
      expect(mockPrismaService.subscriber.findUnique).toHaveBeenCalledWith({
        where: { email },
      });
      expect(mockPrismaService.subscriber.create).toHaveBeenCalledWith({
        data: { email },
      });
      expect(mockMailService.sendWelcomeEmail).toHaveBeenCalledWith(email);
    });

    it('should throw ConflictException if email already exists', async () => {
      const email = 'test@example.com';
      mockPrismaService.subscriber.findUnique.mockResolvedValue({
        id: '550e8400-e29b-41d4-a716-446655440000',
        email,
        createdAt: new Date(),
      });

      await expect(service.register(email)).rejects.toThrow(ConflictException);
      expect(mockPrismaService.subscriber.create).not.toHaveBeenCalled();
    });

    it('should register even if mail sending fails', async () => {
      const email = 'test@example.com';
      const mockSubscriber = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email,
        createdAt: new Date(),
      };
      mockPrismaService.subscriber.findUnique.mockResolvedValue(null);
      mockPrismaService.subscriber.create.mockResolvedValue(mockSubscriber);
      mockMailService.sendWelcomeEmail.mockResolvedValue({
        success: false,
        error: 'Failed to send',
      });

      const result = await service.register(email);

      expect(result).toEqual({
        message: 'Successfully registered',
        subscriberId: mockSubscriber.id,
      });
    });
  });
});
