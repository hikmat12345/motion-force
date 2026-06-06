import { Controller, Post, Get, Body } from '@nestjs/common';
import { FinanceTemplatesService } from './finance-templates.service';
import { CreateFinanceVideoDto, FinanceChartType } from './dto/create-finance-video.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('finance-templates')
export class FinanceTemplatesController {
  constructor(private readonly financeTemplatesService: FinanceTemplatesService) {}

  @Get('chart-types')
  getChartTypes() {
    return {
      chartTypes: Object.values(FinanceChartType).map((type) => ({
        id: type,
        label: type
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
      })),
    };
  }

  @Post()
  createVideo(@CurrentUser() user: JwtPayload, @Body() dto: CreateFinanceVideoDto) {
    return this.financeTemplatesService.createVideo(user.sub, dto);
  }
}
