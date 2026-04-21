import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from './mail.service';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

jest.mock('resend');

describe('MailService', () => {
  let service: MailService;

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockResendInstance = {
    emails: {
      send: jest.fn(),
    },
  };

  beforeEach(async () => {
    mockConfigService.get.mockReturnValue('test-api-key');
    (Resend as jest.Mock).mockImplementation(() => mockResendInstance);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendWelcomeEmail', () => {
    it('should send welcome email successfully', async () => {
      const to = 'test@example.com';
      const mockResponse = { data: { id: 'email_123' }, error: null };
      mockResendInstance.emails.send.mockResolvedValue(mockResponse);

      const result = await service.sendWelcomeEmail(to);

      expect(result).toEqual({ success: true, data: { id: 'email_123' } });
      expect(mockResendInstance.emails.send).toHaveBeenCalledWith({
        from: 'Zentrix <onboarding@resend.dev>',
        to: [to],
        subject: 'Welcome to Zentrix!',
        html: expect.stringContaining('Welcome to Zentrix!'),
      });
    });

    it('should return error when Resend API returns error', async () => {
      const to = 'test@example.com';
      const mockError = { message: 'Invalid API key', name: 'ValidationError' };
      mockResendInstance.emails.send.mockResolvedValue({
        data: null,
        error: mockError,
      });

      const result = await service.sendWelcomeEmail(to);

      expect(result).toEqual({ success: false, error: mockError });
    });

    it('should catch and handle exceptions', async () => {
      const to = 'test@example.com';
      mockResendInstance.emails.send.mockRejectedValue(
        new Error('Network error'),
      );

      const result = await service.sendWelcomeEmail(to);

      expect(result).toEqual({ success: false, error: 'Network error' });
    });

    it('should handle non-Error exceptions', async () => {
      const to = 'test@example.com';
      mockResendInstance.emails.send.mockRejectedValue('Unknown error');

      const result = await service.sendWelcomeEmail(to);

      expect(result).toEqual({ success: false, error: 'Unknown error' });
    });
  });
});
