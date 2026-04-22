import { Test, TestingModule } from '@nestjs/testing';
import { ServiceUnavailableException } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';

describe('AppController', () => {
  let appController: AppController;

  const mockPrismaService = {
    $runCommandRaw: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return health status', async () => {
      mockPrismaService.$runCommandRaw.mockResolvedValue({ ok: 1 });
      expect(await appController.getHealth()).toEqual({
        status: 'ok',
        database: 'connected',
      });
    });

    it('should throw ServiceUnavailableException when database is disconnected', async () => {
      mockPrismaService.$runCommandRaw.mockRejectedValue(
        new Error('DB unreachable'),
      );
      await expect(appController.getHealth()).rejects.toThrow(
        ServiceUnavailableException,
      );
    });
  });
});
