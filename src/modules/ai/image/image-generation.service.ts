import { Injectable, BadRequestException } from '@nestjs/common';
import { FalClientService } from '../common/fal-client.service';
import { FAL_AI_MODELS } from '../../../common/constants/api.constants';
import { GenerateImageDto, ImageModel, ImageResolution } from './dto/generate-image.dto';

// Fal model ID mapping
const MODEL_IDS: Record<ImageModel, string> = {
  'flux-pro':        FAL_AI_MODELS.FLUX_PRO,
  'imagen4':         FAL_AI_MODELS.IMAGEN4,
  'seedream':        FAL_AI_MODELS.SEEDREAM,
  'nano-banana-pro': FAL_AI_MODELS.NANO_BANANA,
};

// Resolution → pixel count per long edge
const RESOLUTION_PX: Record<ImageResolution, number> = {
  '1K': 1024,
  '2K': 2048,
  '4K': 4096,
};

// Aspect ratio → multiplier for pricing
const RESOLUTION_MULTIPLIERS: Record<ImageResolution, number> = {
  '1K': 1,
  '2K': 2,
  '4K': 4,
};

@Injectable()
export class ImageGenerationService {
  constructor(private readonly falClient: FalClientService) {}

  /**
   * Start an async image generation job.
   * Returns a taskId used to poll status.
   */
  async generateImage(dto: GenerateImageDto): Promise<{ taskId: string; model: string }> {
    const modelId = MODEL_IDS[dto.model];
    if (!modelId) throw new BadRequestException(`Unknown model: ${dto.model}`);

    const input = this.buildInput(dto);
    const { requestId } = await this.falClient.submit(modelId, input);

    return { taskId: requestId, model: dto.model };
  }

  /**
   * Poll the status of a running generation job.
   */
  async getStatus(model: ImageModel, taskId: string) {
    const modelId = MODEL_IDS[model];
    if (!modelId) throw new BadRequestException(`Unknown model: ${model}`);

    const status = await this.falClient.getStatus(modelId, taskId);

    if (status.status === 'COMPLETED') {
      const result = await this.falClient.getResult(modelId, taskId);
      const imageUrl = result.output?.images?.[0]?.url;
      return { status: 'completed', imageUrl };
    }

    if (status.status === 'FAILED') {
      return { status: 'failed', error: status.error };
    }

    return { status: 'pending' };
  }

  getResolutionMultiplier(resolution: ImageResolution = '1K'): number {
    return RESOLUTION_MULTIPLIERS[resolution];
  }

  private buildInput(dto: GenerateImageDto): Record<string, unknown> {
    const aspectRatio = dto.aspectRatio ?? '1:1';
    const resolution = dto.resolution ?? '1K';
    const px = RESOLUTION_PX[resolution];

    const [wRatio, hRatio] = aspectRatio.split(':').map(Number);
    const isLandscape = wRatio >= hRatio;

    const width = isLandscape ? px : Math.round(px * (wRatio / hRatio));
    const height = isLandscape ? Math.round(px * (hRatio / wRatio)) : px;

    const base: Record<string, unknown> = {
      prompt: dto.prompt,
      image_size: { width, height },
      num_images: 1,
      enable_safety_checker: true,
    };

    // For editing models — attach source images
    if (dto.imageUrls?.length) {
      base.image_url = dto.imageUrls[0];
    }

    return base;
  }
}
