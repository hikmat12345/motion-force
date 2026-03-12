import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { CreditsService } from './credits.service';

@Controller('credits')
@UseGuards(JwtAuthGuard)
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get('balance')
  getBalance(@CurrentUser() user: JwtPayload) {
    return this.creditsService.getBalance(user.sub);
  }

  @Post('deduct')
  async deduct(
    @CurrentUser() user: JwtPayload,
    @Body() body: { amount: number; reason: string },
  ) {
    if (!body.amount || body.amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    return this.creditsService.deduct(user.sub, body.amount, body.reason);
  }

  @Get('pricing')
  getPricing() {
    return this.creditsService.getPricingInfo();
  }
}
