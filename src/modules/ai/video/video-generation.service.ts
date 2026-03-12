import { Injectable, BadRequestException } from '@nestjs/common';
import { FalClientService } from '../common/fal-client.service';
import { FAL_AI_MODELS } from '../../../common/constants/api.constants';
import { GenerateVideoDto, VideoModel } from './dto/generate-video.dto';

const MODEL_IDS: Record<VideoModel, string> = {
  'sora-2':        FAL_AI_MODELS.SORA_2,
  'kling-3.0':     FAL_AI_MODELS.KLING_PRO,
  'veo-3.1-fast':  FAL_AI_MODELS.VEO_FAST,
  'veo-3.1-quality': FAL_AI_MODELS.VEO_QUALITY,
};

@Injectable()
export class VideoGenerationService {
  constructor(private readonly falClient: FalClientService) {}

  async generateVideo(dto: GenerateVideoDto): Promise<{ taskId: string; model: string }> {
    const modelId = MODEL_IDS[dto.model];
    if (!modelId) throw new BadRequestException(`Unknown model: ${dto.model}`);

    const input = this.buildInput(dto);
    const { requestId } = await this.falClient.submit(modelId, input);

    return { taskId: requestId, model: dto.model };
  }

  async getStatus(model: VideoModel, taskId: string) {
    const modelId = MODEL_IDS[model];
    if (!modelId) throw new BadRequestException(`Unknown model: ${model}`);

    const status = await this.falClient.getStatus(modelId, taskId);

    if (status.status === 'COMPLETED') {
      const result = await this.falClient.getResult(modelId, taskId);
      const videoUrl = result.output?.video?.url;
      return { status: 'completed', videoUrl };
    }

    if (status.status === 'FAILED') {
      return { status: 'failed', error: status.error };
    }

    return { status: 'pending' };
  }

  private buildInput(dto: GenerateVideoDto): Record<string, unknown> {
    const base: Record<string, unknown> = {
      prompt: dto.prompt,
      duration: dto.durationSeconds,
      aspect_ratio: dto.aspectRatio ?? '16:9',
    };

    if (dto.startImageUrl) {
      base.image_url = dto.startImageUrl;
    }

    if (dto.resolution) {
      base.resolution = dto.resolution;
    }

    // Kling-specific
    if (dto.model === 'kling-3.0' && dto.includeAudio) {
      base.with_audio = true;
    }

    return base;
  }
}
