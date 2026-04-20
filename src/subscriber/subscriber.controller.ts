import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { SubscriberService } from './subscriber.service';
import { RegisterSubscriberDto } from './dto/register-subscriber.dto';

@ApiTags('subscribers')
@Controller('subscribers')
export class SubscriberController {
  constructor(private readonly subscriberService: SubscriberService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new subscriber',
    description: 'Register a new email to receive notifications',
  })
  @ApiBody({ type: RegisterSubscriberDto })
  @ApiResponse({
    status: 201,
    description: 'Subscriber registered successfully',
    schema: {
      example: { message: 'Successfully registered', subscriberId: 1 },
    },
  })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  @ApiResponse({ status: 400, description: 'Invalid email format' })
  async register(@Body() registerDto: RegisterSubscriberDto) {
    return this.subscriberService.register(registerDto.email);
  }
}
