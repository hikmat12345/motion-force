import { Injectable, BadRequestException } from '@nestjs/common';
import {
  CreateFinanceVideoDto,
  FinanceChartType,
} from './dto/create-finance-video.dto';
import { RenderQueueService } from '../render-queue/render-queue.service';
import { UsersService } from '../users/users.service';
import { RENDER_CREDITS } from '../../common/constants/pricing.constants';
import { RenderJob } from '../render-queue/render-job.entity';

const CHART_TO_COMPOSITION: Record<FinanceChartType, string> = {
  [FinanceChartType.CANDLESTICK]: 'CandlestickChart',
  [FinanceChartType.LINE_CHART]: 'LineChart',
  [FinanceChartType.OHLC]: 'OHLCChart',
  [FinanceChartType.NUMBER_REVEAL]: 'NumberReveal',
  [FinanceChartType.MARKET_SUMMARY]: 'MarketSummary',
};

@Injectable()
export class FinanceTemplatesService {
  constructor(
    private readonly renderQueueService: RenderQueueService,
    private readonly usersService: UsersService,
  ) {}

  async createVideo(
    userId: string,
    dto: CreateFinanceVideoDto,
  ): Promise<RenderJob> {
    this.validateData(dto);
    await this.usersService.deductCredits(userId, RENDER_CREDITS.FINANCE_RENDER);

    const compositionId = CHART_TO_COMPOSITION[dto.chartType];

    return this.renderQueueService.create(userId, {
      templateId: compositionId,
      payload: {
        title: dto.title ?? dto.ticker ?? 'Market Data',
        ticker: dto.ticker,
        ohlcData: dto.ohlcData,
        lineData: dto.lineData,
        numberReveal: dto.numberReveal,
        marketItems: dto.marketItems,
        theme: dto.theme ?? 'dark',
        backgroundColor: dto.backgroundColor,
      },
      webhookUrl: dto.webhookUrl,
      estimatedDurationS: 15,
    });
  }

  private validateData(dto: CreateFinanceVideoDto): void {
    switch (dto.chartType) {
      case FinanceChartType.CANDLESTICK:
      case FinanceChartType.OHLC:
        if (!dto.ohlcData?.length) {
          throw new BadRequestException('ohlcData is required for this chart type');
        }
        break;
      case FinanceChartType.LINE_CHART:
        if (!dto.lineData?.length) {
          throw new BadRequestException('lineData is required for line charts');
        }
        break;
      case FinanceChartType.NUMBER_REVEAL:
        if (!dto.numberReveal) {
          throw new BadRequestException('numberReveal is required for number reveal videos');
        }
        break;
      case FinanceChartType.MARKET_SUMMARY:
        if (!dto.marketItems?.length) {
          throw new BadRequestException('marketItems are required for market summary videos');
        }
        break;
    }
  }
}
