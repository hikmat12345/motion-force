import { IsUrl, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { CaptionStyle } from '../caption-style.enum';

export class AddCaptionsDto {
  /** Source video URL (S3 or public) */
  @IsUrl()
  videoUrl: string;

  @IsEnum(CaptionStyle)
  style: CaptionStyle;

  /** Whether to auto-transcribe (true) or use provided SRT */
  @IsOptional()
  @IsBoolean()
  autoTranscribe?: boolean;

  /** Pre-existing SRT content (if autoTranscribe=false) */
  @IsOptional()
  srtContent?: string;

  @IsOptional()
  @IsUrl()
  webhookUrl?: string;
}
