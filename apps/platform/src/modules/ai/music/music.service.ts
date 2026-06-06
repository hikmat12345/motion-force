import { Injectable, Logger, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { SUNO_BASE_URL } from '../../../common/constants/api.constants';
import { GenerateMusicDto } from './dto/generate-music.dto';

export interface MusicTrack {
  id: string;
  audioUrl: string;
  imageUrl?: string;
  title: string;
  duration?: number;
  status: 'pending' | 'streaming' | 'complete' | 'error';
}

@Injectable()
export class MusicService {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(MusicService.name);

  constructor(private readonly configService: ConfigService) {
    this.http = axios.create({
      baseURL: SUNO_BASE_URL,
      headers: {
        'Api-Key': this.configService.getOrThrow<string>('SUNO_API_KEY'),
        'Content-Type': 'application/json',
      },
    });
  }

  async generateMusic(dto: GenerateMusicDto): Promise<{ taskId: string }> {
    if (!dto.customMode && !dto.prompt) {
      throw new BadRequestException('Either prompt or customMode with style/title is required');
    }

    const body: Record<string, unknown> = {
      model: 'V4',
      instrumental: dto.instrumental ?? false,
      customMode: dto.customMode ?? false,
    };

    if (dto.customMode) {
      body.style = dto.style;
      body.title = dto.title;
      if (dto.prompt) body.prompt = dto.prompt;
      if (dto.negativeTags) body.negativeTags = dto.negativeTags;
      if (dto.vocalGender) body.vocalGender = dto.vocalGender;
    } else {
      body.prompt = dto.prompt;
    }

    try {
      const response = await this.http.post('/generate', body);
      const taskId = response.data?.task_id ?? response.data?.id;
      return { taskId };
    } catch (error) {
      this.logger.error(`Suno generation failed: ${error.message}`);
      throw new InternalServerErrorException('Music generation failed');
    }
  }

  async getMusicStatus(taskId: string): Promise<{
    status: string;
    tracks?: MusicTrack[];
  }> {
    try {
      const response = await this.http.get(`/feed/${taskId}`);
      const data = response.data;

      if (!data || data.status === 'error') {
        return { status: 'failed' };
      }

      if (data.status !== 'complete') {
        return { status: 'pending' };
      }

      const tracks: MusicTrack[] = (data.data ?? [data]).map((item: any) => ({
        id: item.id,
        audioUrl: item.audio_url,
        imageUrl: item.image_url,
        title: item.title ?? 'Generated Track',
        duration: item.duration,
        status: 'complete',
      }));

      return { status: 'completed', tracks };
    } catch (error) {
      this.logger.error(`Suno status check failed: ${error.message}`);
      return { status: 'failed' };
    }
  }
}
