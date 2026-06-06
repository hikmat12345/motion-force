import {
  IsString,
  IsObject,
  IsOptional,
  IsUrl,
  IsInt,
  Min,
  Max,
} from 'class-validator';

export class CreateRenderJobDto {
  @IsString()
  templateId: string;

  @IsObject()
  payload: Record<string, any>;

  @IsOptional()
  @IsUrl()
  webhookUrl?: string;

  /** Estimated output duration in seconds — used for credit calculation */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(300)
  estimatedDurationS?: number;
}
