import { Test, TestingModule } from '@nestjs/testing';
import { SubscriberService } from './subscriber.service';
import { PrismaService } from '../prisma.service';
import { Prisma } from '@prisma/client';

describe('SubscriberService', () => {
  let service: SubscriberService;

  const mockPrismaService = {
    subscriber: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriberService,
        { provide: PrismaService, useValue: mockPrismaService },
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
      mockPrismaService.subscriber.create.mockResolvedValue(mockSubscriber);

      const result = await service.register(email);

      expect(result).toEqual({
        message: 'Successfully registered',
        subscriberId: mockSubscriber.id,
      });
      expect(mockPrismaService.subscriber.create).toHaveBeenCalledWith({
        data: { email },
      });
    });

    it('should throw error if email already exists (handled by database)', async () => {
      const email = 'test@example.com';
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        { code: 'P2002', clientVersion: '0.0.1' },
      );
      mockPrismaService.subscriber.create.mockRejectedValue(prismaError);

      await expect(service.register(email)).rejects.toThrow(
        Prisma.PrismaClientKnownRequestError,
      );
    });
  });
});
