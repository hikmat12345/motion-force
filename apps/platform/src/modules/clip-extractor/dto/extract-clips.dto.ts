import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsBoolean,
  IsUrl,
} from 'class-validator';

export class ExtractClipsDto {
  /** S3 URL or public URL of the source video */
  @IsUrl()
  videoUrl: string;

  /** Max number of clips to extract */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  maxClips?: number;

  /** Min clip length in seconds */
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(60)
  minClipS?: number;

  /** Max clip length in seconds */
  @IsOptional()
  @IsInt()
  @Min(15)
  @Max(120)
  maxClipS?: number;

  /** Whether to auto-add animated captions to each clip */
  @IsOptional()
  @IsBoolean()
  addCaptions?: boolean;

  /** Caption style preset (if addCaptions=true) */
  @IsOptional()
  @IsString()
  captionStyle?: string;

  /** Webhook URL to notify when extraction is complete */
  @IsOptional()
  @IsUrl()
  webhookUrl?: string;
}
