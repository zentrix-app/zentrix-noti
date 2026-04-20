import { Test, TestingModule } from '@nestjs/testing';
import { SubscriberController } from './subscriber.controller';
import { SubscriberService } from './subscriber.service';

describe('SubscriberController', () => {
  let controller: SubscriberController;

  const mockSubscriberService = {
    register: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubscriberController],
      providers: [
        { provide: SubscriberService, useValue: mockSubscriberService },
      ],
    }).compile();

    controller = module.get<SubscriberController>(SubscriberController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call subscriberService.register with the email from DTO', async () => {
      const email = 'test@example.com';
      const expectedResult = {
        message: 'Successfully registered',
        subscriberId: '550e8400-e29b-41d4-a716-446655440000',
      };
      mockSubscriberService.register.mockResolvedValue(expectedResult);

      const result = await controller.register({ email });

      expect(result).toEqual(expectedResult);
      expect(mockSubscriberService.register).toHaveBeenCalledWith(email);
    });
  });
});
