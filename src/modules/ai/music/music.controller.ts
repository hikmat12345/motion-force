import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { MusicService } from './music.service';
import { CreditsService } from '../../credits/credits.service';
import { GenerateMusicDto } from './dto/generate-music.dto';

@Controller('ai/music')
@UseGuards(JwtAuthGuard)
export class MusicController {
  constructor(
    private readonly musicService: MusicService,
    private readonly creditsService: CreditsService,
  ) {}

  @Post('generate')
  async generate(
    @CurrentUser() user: JwtPayload,
    @Body() dto: GenerateMusicDto,
  ) {
    const cost = this.creditsService.calculateMusicCost();
    await this.creditsService.checkAndDeduct(user.sub, cost, 'music:suno');

    try {
      return await this.musicService.generateMusic(dto);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  @Get('status')
  async getStatus(@Query('taskId') taskId: string) {
    return this.musicService.getMusicStatus(taskId);
  }
}
