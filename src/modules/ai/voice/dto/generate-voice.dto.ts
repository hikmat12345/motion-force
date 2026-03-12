import { IsString, IsOptional, IsNumber, Min, Max, IsIn } from 'class-validator';

export class GenerateVoiceDto {
  @IsString()
  text: string;

  /** ElevenLabs voice ID */
  @IsString()
  voiceId: string;

  @IsOptional()
  @IsNumber()
  @Min(0.5)
  @Max(2.0)
  speed?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  stability?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  similarity?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  style?: number;
}

export class GenerateSfxDto {
  @IsString()
  prompt: string;

  @IsOptional()
  @IsNumber()
  @Min(0.5)
  @Max(22)
  durationSeconds?: number;
}

export class VoiceIsolatorDto {
  @IsString()
  audioUrl: string;
}
