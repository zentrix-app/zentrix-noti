import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { SubscriberService } from './subscriber.service';
import { RegisterSubscriberDto } from './dto/register-subscriber.dto';

@Controller('subscribers')
export class SubscriberController {
  constructor(private readonly subscriberService: SubscriberService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterSubscriberDto) {
    return this.subscriberService.register(registerDto.email);
  }
}
