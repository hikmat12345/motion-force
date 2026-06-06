import {
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  Matches,
  IsEnum,
} from 'class-validator';

export enum WatermarkPosition {
  TOP_LEFT = 'top-left',
  TOP_RIGHT = 'top-right',
  BOTTOM_LEFT = 'bottom-left',
  BOTTOM_RIGHT = 'bottom-right',
  CENTER = 'center',
}

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

export class UpsertBrandKitDto {
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @Matches(HEX_REGEX)
  primaryColor?: string;

  @IsOptional()
  @Matches(HEX_REGEX)
  secondaryColor?: string;

  @IsOptional()
  @Matches(HEX_REGEX)
  accentColor?: string;

  @IsOptional()
  @IsString()
  fontFamily?: string;

  @IsOptional()
  @IsString()
  introUrl?: string;

  @IsOptional()
  @IsString()
  outroUrl?: string;

  @IsOptional()
  @IsString()
  watermarkUrl?: string;

  @IsOptional()
  @IsEnum(WatermarkPosition)
  watermarkPosition?: WatermarkPosition;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  watermarkOpacity?: number;

  @IsOptional()
  @IsBoolean()
  autoApply?: boolean;
}
