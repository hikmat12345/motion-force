import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  RawBodyRequest,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { Public } from '../../common/decorators/public.decorator';
import { SubscriptionsService } from './subscriptions.service';
import { PlanName } from '../../common/constants/pricing.constants';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post('checkout')
  async createCheckout(
    @CurrentUser() user: JwtPayload,
    @Body() body: { planName: PlanName; successUrl: string; cancelUrl: string },
  ) {
    return this.subscriptionsService.createCheckoutSession(
      user.sub,
      body.planName,
      body.successUrl,
      body.cancelUrl,
    );
  }

  @Post('topup')
  async createTopUp(
    @CurrentUser() user: JwtPayload,
    @Body() body: { credits: number; successUrl: string; cancelUrl: string },
  ) {
    return this.subscriptionsService.createTopUpCheckoutSession(
      user.sub,
      body.credits,
      body.successUrl,
      body.cancelUrl,
    );
  }

  @Post('portal')
  async customerPortal(
    @CurrentUser() user: JwtPayload,
    @Body() body: { returnUrl: string },
  ) {
    return this.subscriptionsService.createCustomerPortal(user.sub, body.returnUrl);
  }

  @Public()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    const event = this.subscriptionsService.constructEvent(
      req.rawBody!,
      signature,
    );
    await this.subscriptionsService.handleWebhookEvent(event);
    return { received: true };
  }
}
