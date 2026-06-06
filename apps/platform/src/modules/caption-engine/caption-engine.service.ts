import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { AddCaptionsDto } from './dto/add-captions.dto';
import {
  CaptionStyle,
  CAPTION_STYLE_CONFIG,
  CAPTION_STYLE_LABELS,
} from './caption-style.enum';
import { RenderQueueService } from '../render-queue/render-queue.service';
import { UsersService } from '../users/users.service';
import { RENDER_CREDITS } from '../../common/constants/pricing.constants';
import { RenderJob } from '../render-queue/render-job.entity';

@Injectable()
export class CaptionEngineService {
  private readonly logger = new Logger(CaptionEngineService.name);

  constructor(
    private readonly renderQueueService: RenderQueueService,
    private readonly usersService: UsersService,
  ) {}

  getStyles() {
    return Object.values(CaptionStyle).map((style) => ({
      id: style,
      label: CAPTION_STYLE_LABELS[style],
      config: CAPTION_STYLE_CONFIG[style],
    }));
  }

  async addCaptions(userId: string, dto: AddCaptionsDto): Promise<RenderJob> {
    await this.usersService.deductCredits(userId, RENDER_CREDITS.CAPTION_BAKE);

    let srtContent = dto.srtContent;

    if (dto.autoTranscribe !== false && !srtContent) {
      srtContent = await this.transcribeToSrt(dto.videoUrl);
    }

    const styleConfig = CAPTION_STYLE_CONFIG[dto.style];

    return this.renderQueueService.create(userId, {
      templateId: 'CaptionOverlay',
      payload: {
        videoUrl: dto.videoUrl,
        srtContent,
        style: dto.style,
        styleConfig,
      },
      webhookUrl: dto.webhookUrl,
    });
  }

  private async transcribeToSrt(videoUrl: string): Promise<string> {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return this.mockSrt();
    }

    try {
      const videoResp = await axios.get<Buffer>(videoUrl, {
        responseType: 'arraybuffer',
        timeout: 60_000,
      });

      const formData = new FormData();
      const blob = new Blob([videoResp.data], { type: 'video/mp4' });
      formData.append('file', blob, 'video.mp4');
      formData.append('model', 'whisper-1');
      formData.append('response_format', 'srt');

      const resp = await axios.post<string>(
        'https://api.openai.com/v1/audio/transcriptions',
        formData,
        {
          headers: { Authorization: `Bearer ${openaiKey}` },
          timeout: 120_000,
        },
      );

      return resp.data;
    } catch (err: any) {
      this.logger.error(`SRT transcription failed: ${err.message}`);
      return this.mockSrt();
    }
  }

  private mockSrt(): string {
    return `1
00:00:00,000 --> 00:00:03,000
Welcome to MotionForce

2
00:00:03,000 --> 00:00:07,000
AI-powered video creation at your fingertips

3
00:00:07,000 --> 00:00:12,000
Create stunning content in minutes`;
  }
}
