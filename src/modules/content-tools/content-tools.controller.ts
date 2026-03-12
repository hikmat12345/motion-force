import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { ContentToolsService } from './content-tools.service';
import { CreditsService } from '../credits/credits.service';
import { UpscaleDto, VideoDownloaderDto, VideoDownloaderPreviewDto, WatermarkRemoverDto } from './dto/tools.dto';

@Controller('tools')
@UseGuards(JwtAuthGuard)
export class ContentToolsController {
  constructor(
    private readonly toolsService: ContentToolsService,
    private readonly creditsService: CreditsService,
  ) {}

  // ─── Upscaler ────────────────────────────────────────────────────────────

  @Post('upscale')
  async upscale(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpscaleDto,
  ) {
    const cost = this.creditsService.calculateUpscaleCost(dto.scale);
    await this.creditsService.checkAndDeduct(user.sub, cost, `tool:upscale:${dto.scale}`);

    try {
      return await this.toolsService.upscaleMedia(dto);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  @Get('upscale/status')
  async getUpscaleStatus(@Query('taskId') taskId: string) {
    return this.toolsService.getUpscaleStatus(taskId);
  }

  // ─── Watermark Remover ────────────────────────────────────────────────────

  @Post('watermark-remove')
  async removeWatermark(
    @CurrentUser() user: JwtPayload,
    @Body() dto: WatermarkRemoverDto,
  ) {
    const cost = 30;
    await this.creditsService.checkAndDeduct(user.sub, cost, 'tool:watermark-remove');

    try {
      return await this.toolsService.removeWatermark(dto.videoUrl);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  // ─── Video Downloader ─────────────────────────────────────────────────────

  @Post('downloader/preview')
  getVideoPreview(@Body() dto: VideoDownloaderPreviewDto) {
    return this.toolsService.getVideoPreview(dto);
  }

  @Post('downloader/download')
  async downloadVideo(
    @CurrentUser() user: JwtPayload,
    @Body() dto: VideoDownloaderDto,
  ) {
    // Free feature — no credit deduction
    return this.toolsService.downloadVideo(dto);
  }
}
