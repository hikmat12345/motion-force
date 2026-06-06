import { Controller, Get, Put, Body } from '@nestjs/common';
import { BrandKitService } from './brand-kit.service';
import { UpsertBrandKitDto } from './dto/upsert-brand-kit.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('brand-kit')
export class BrandKitController {
  constructor(private readonly brandKitService: BrandKitService) {}

  @Get()
  get(@CurrentUser() user: JwtPayload) {
    return this.brandKitService.getOrCreate(user.sub);
  }

  @Put()
  upsert(@CurrentUser() user: JwtPayload, @Body() dto: UpsertBrandKitDto) {
    return this.brandKitService.upsert(user.sub, dto);
  }
}
