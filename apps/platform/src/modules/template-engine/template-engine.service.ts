import { Injectable, BadRequestException } from '@nestjs/common';
import { DispatchRenderDto, RenderResolution } from './dto/dispatch-render.dto';
import { RenderQueueService } from '../render-queue/render-queue.service';
import { RenderJob } from '../render-queue/render-job.entity';

/** All registered Remotion composition IDs */
const VALID_COMPOSITIONS = new Set([
  // Core templates
  'TextReveal',
  'LogoIntro',
  'SlideshowVideo',
  'ProductPromo',
  // Finance templates
  'CandlestickChart',
  'LineChart',
  'OHLCChart',
  'NumberReveal',
  'MarketSummary',
  // Story templates
  'StorySlideshow',
  'AsmrStory',
  // Caption templates
  'CaptionOverlay',
  // Viral clips
  'ViralClip',
]);

@Injectable()
export class TemplateEngineService {
  constructor(private readonly renderQueueService: RenderQueueService) {}

  async dispatch(userId: string, dto: DispatchRenderDto): Promise<RenderJob> {
    if (!VALID_COMPOSITIONS.has(dto.compositionId)) {
      throw new BadRequestException(
        `Unknown composition "${dto.compositionId}". Valid: ${[...VALID_COMPOSITIONS].join(', ')}`,
      );
    }

    const resolution = dto.resolution ?? RenderResolution.HD;
    const [width, height] = resolution.split('x').map(Number);

    return this.renderQueueService.create(userId, {
      templateId: dto.compositionId,
      payload: {
        ...dto.props,
        __resolution: { width, height },
        __applyBrandKit: dto.applyBrandKit ?? false,
      },
      webhookUrl: dto.webhookUrl,
      estimatedDurationS: dto.durationS,
    });
  }

  listCompositions(): string[] {
    return [...VALID_COMPOSITIONS];
  }
}
