import { IsString, IsUrl, IsOptional, IsIn } from 'class-validator';

export class UpscaleDto {
  @IsUrl()
  mediaUrl: string;

  @IsIn(['2x', '4x'])
  scale: '2x' | '4x';
}

export class WatermarkRemoverDto {
  @IsUrl()
  videoUrl: string;
}

export class VideoDownloaderDto {
  @IsString()
  url: string;

  /** Requested quality — provider will pick closest available */
  @IsOptional()
  @IsIn(['360p', '480p', '720p', '1080p', 'best'])
  quality?: '360p' | '480p' | '720p' | '1080p' | 'best';
}

export class VideoDownloaderPreviewDto {
  @IsString()
  url: string;
}
