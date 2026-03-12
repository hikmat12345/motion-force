import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { VoiceService } from './voice.service';
import { CreditsService } from '../../credits/credits.service';
import { GenerateVoiceDto, GenerateSfxDto, VoiceIsolatorDto } from './dto/generate-voice.dto';

@Controller('ai/voice')
@UseGuards(JwtAuthGuard)
export class VoiceController {
  constructor(
    private readonly voiceService: VoiceService,
    private readonly creditsService: CreditsService,
  ) {}

  @Get('voices')
  getVoices() {
    return this.voiceService.getAvailableVoices();
  }

  @Post('tts')
  async textToSpeech(
    @CurrentUser() user: JwtPayload,
    @Body() dto: GenerateVoiceDto,
  ) {
    const cost = this.creditsService.calculateTtsCost(dto.text.length);
    await this.creditsService.checkAndDeduct(user.sub, cost, 'voice:tts');

    try {
      return await this.voiceService.textToSpeech(dto);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  @Post('sfx')
  async generateSfx(
    @CurrentUser() user: JwtPayload,
    @Body() dto: GenerateSfxDto,
  ) {
    const cost = this.creditsService.calculateSfxCost();
    await this.creditsService.checkAndDeduct(user.sub, cost, 'voice:sfx');

    try {
      return await this.voiceService.generateSfx(dto);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  @Post('isolate')
  async isolateVoice(
    @CurrentUser() user: JwtPayload,
    @Body() dto: VoiceIsolatorDto,
  ) {
    // Small fixed cost for voice isolation
    const cost = 30;
    await this.creditsService.checkAndDeduct(user.sub, cost, 'voice:isolate');

    try {
      return await this.voiceService.isolateVoice(dto.audioUrl);
    } catch (err) {
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }
}
