import { IsString, IsOptional, IsIn, IsNumber, Min, Max } from 'class-validator';

export type VideoModel = 'sora-2' | 'kling-3.0' | 'veo-3.1-fast' | 'veo-3.1-quality';
export type VideoAspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | '3:4';
export type VideoResolution = '480p' | '720p' | '1080p' | '4K';

export class GenerateVideoDto {
  @IsString()
  prompt: string;

  @IsIn(['sora-2', 'kling-3.0', 'veo-3.1-fast', 'veo-3.1-quality'])
  model: VideoModel;

  @IsNumber()
  @Min(4)
  @Max(15)
  durationSeconds: number;

  @IsOptional()
  @IsIn(['16:9', '9:16', '1:1', '4:3', '3:4'])
  aspectRatio?: VideoAspectRatio;

  @IsOptional()
  @IsIn(['480p', '720p', '1080p', '4K'])
  resolution?: VideoResolution;

  /** For image-to-video — start frame image URL */
  @IsOptional()
  @IsString()
  startImageUrl?: string;

  /** For Kling — include audio generation */
  @IsOptional()
  includeAudio?: boolean;
}
