import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { VideoGenerationService } from './video-generation.service';
import { CreditsService } from '../../credits/credits.service';
import { GenerateVideoDto } from './dto/generate-video.dto';

@Controller('ai/video')
@UseGuards(JwtAuthGuard)
export class VideoGenerationController {
  constructor(
    private readonly videoService: VideoGenerationService,
    private readonly creditsService: CreditsService,
  ) {}

  @Post('generate')
  async generate(
    @CurrentUser() user: JwtPayload,
    @Body() dto: GenerateVideoDto,
  ) {
    const cost = this.creditsService.calculateVideoCost(dto.model, dto.durationSeconds);
    await this.creditsService.checkAndDeduct(user.sub, cost, `video:${dto.model}`);

    try {
      return await this.videoService.generateVideo(dto);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  @Get('status')
  async getStatus(
    @Query('model') model: string,
    @Query('taskId') taskId: string,
  ) {
    return this.videoService.getStatus(model as any, taskId);
  }
}
