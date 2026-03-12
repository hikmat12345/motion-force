import {
  Injectable,
  Logger,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { UpscaleDto, VideoDownloaderDto, VideoDownloaderPreviewDto } from './dto/tools.dto';

/** Supported video download sources */
const SUPPORTED_DOMAINS = [
  'youtube.com', 'youtu.be',
  'instagram.com', 'tiktok.com',
  'twitter.com', 'x.com',
  'vimeo.com', 'facebook.com',
];

@Injectable()
export class ContentToolsService {
  private readonly logger = new Logger(ContentToolsService.name);

  constructor(private readonly configService: ConfigService) {}

  // ─── AI Upscaler ──────────────────────────────────────────────────────────

  async upscaleMedia(dto: UpscaleDto): Promise<{ taskId: string }> {
    /**
     * Integration point: call a video upscaling API.
     * Options: Replicate (real-esrgan), Topaz Video AI API, or Fal.ai upscaler.
     * Return a taskId for polling.
     */
    const falApiKey = this.configService.get<string>('FAL_AI_API_KEY');
    const modelId = 'fal-ai/esrgan';
    const scaleFactor = dto.scale === '4x' ? 4 : 2;

    try {
      const response = await axios.post(
        `https://queue.fal.run/${modelId}`,
        { input: { image_url: dto.mediaUrl, scale: scaleFactor } },
        { headers: { Authorization: `Key ${falApiKey}` } },
      );

      return { taskId: response.data.request_id };
    } catch (error) {
      this.logger.error(`Upscale submission failed: ${error.message}`);
      throw new InternalServerErrorException('Upscaler service unavailable');
    }
  }

  async getUpscaleStatus(taskId: string): Promise<{ status: string; outputUrl?: string }> {
    const falApiKey = this.configService.get<string>('FAL_AI_API_KEY');
    const modelId = 'fal-ai/esrgan';

    try {
      const response = await axios.get(
        `https://queue.fal.run/${modelId}/requests/${taskId}/status`,
        { headers: { Authorization: `Key ${falApiKey}` } },
      );

      const { status, output } = response.data;

      if (status === 'COMPLETED') {
        return { status: 'completed', outputUrl: output?.image?.url };
      }
      if (status === 'FAILED') {
        return { status: 'failed' };
      }
      return { status: 'pending' };
    } catch (error) {
      this.logger.error(`Upscale status check failed: ${error.message}`);
      return { status: 'failed' };
    }
  }

  // ─── Video Downloader ─────────────────────────────────────────────────────

  async getVideoPreview(dto: VideoDownloaderPreviewDto): Promise<{
    title: string;
    thumbnail: string;
    duration?: number;
    formats: Array<{ quality: string; filesize?: number }>;
  }> {
    this.validateDownloadUrl(dto.url);

    /**
     * Integration point: use yt-dlp (child process) or a downloader API.
     * For production, use a managed service (e.g., RapidAPI video downloader).
     */
    try {
      // Placeholder — real implementation uses yt-dlp or similar service
      return {
        title: 'Video Preview',
        thumbnail: '',
        duration: undefined,
        formats: [
          { quality: '1080p' },
          { quality: '720p' },
          { quality: '480p' },
          { quality: '360p' },
        ],
      };
    } catch (error) {
      this.logger.error(`Video preview failed: ${error.message}`);
      throw new BadRequestException('Could not fetch video info from this URL');
    }
  }

  async downloadVideo(dto: VideoDownloaderDto): Promise<{ downloadUrl: string; filename: string }> {
    this.validateDownloadUrl(dto.url);

    /**
     * Integration point: trigger yt-dlp download, upload to S3, return signed URL.
     * In Lambda: use yt-dlp layer, stream to S3.
     * Alternatively: use RapidAPI YouTube downloader or similar.
     */
    throw new InternalServerErrorException(
      'Video download service not yet configured. See README for yt-dlp Lambda layer setup.',
    );
  }

  // ─── Watermark Remover ────────────────────────────────────────────────────

  async removeWatermark(videoUrl: string): Promise<{ taskId: string }> {
    /**
     * Integration point: call an inpainting API that detects and removes watermarks.
     * Options: Replicate (lama-cleaner), custom FFmpeg pipeline, or commercial API.
     */
    this.logger.log(`Watermark removal requested for: ${videoUrl}`);

    throw new InternalServerErrorException(
      'Watermark removal service not yet configured. See README for setup.',
    );
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private validateDownloadUrl(url: string): void {
    try {
      const parsed = new URL(url);
      const isSupported = SUPPORTED_DOMAINS.some((d) =>
        parsed.hostname.includes(d),
      );
      if (!isSupported) {
        throw new BadRequestException(
          `Unsupported URL. Supported sources: ${SUPPORTED_DOMAINS.join(', ')}`,
        );
      }
    } catch {
      throw new BadRequestException('Invalid URL');
    }
  }
}
