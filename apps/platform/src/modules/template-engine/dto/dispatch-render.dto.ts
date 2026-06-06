import {
  IsString,
  IsObject,
  IsOptional,
  IsUrl,
  IsInt,
  Min,
  Max,
  IsEnum,
} from 'class-validator';

export enum RenderResolution {
  HD = '1920x1080',
  VERTICAL = '1080x1920',
  SQUARE = '1080x1080',
  FOUR_K = '3840x2160',
}

export class DispatchRenderDto {
  /** Registered Remotion composition ID */
  @IsString()
  compositionId: string;

  /** Dynamic props passed to the Remotion composition */
  @IsObject()
  props: Record<string, any>;

  @IsOptional()
  @IsEnum(RenderResolution)
  resolution?: RenderResolution;

  /** Estimated output duration in seconds (affects credit cost) */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(300)
  durationS?: number;

  /** Callback URL for job completion notification */
  @IsOptional()
  @IsUrl()
  webhookUrl?: string;

  /** Whether to apply brand kit to this render */
  @IsOptional()
  applyBrandKit?: boolean;
}
